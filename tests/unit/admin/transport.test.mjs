import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/"))
      return {
        url: new URL(`../../../src/${specifier.slice(2)}.ts`, import.meta.url).href,
        shortCircuit: true,
      };
    if (
      specifier.startsWith(".") &&
      !/\.[a-z]+$/.test(specifier) &&
      context.parentURL?.includes("/src/")
    )
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const { AdminClient, AdminApiError } = await import("../../../src/services/http/admin/client.ts");
const { createIntent, sendIntent } =
  await import("../../../src/features/admin/operations/intent.ts");
const { parseSession } = await import("../../../src/features/admin/auth/types.ts");
const { readPaymentFresh } = await import("../../../src/features/admin/payments/api.ts");
hook.deregister();
test("principal receipt lookup pages within its order until the summary ID is found", async () => {
  const paths = [];
  const client = {
    request: async (path) => {
      paths.push(path);
      return { items: paths.length === 3 ? [{ id: "principal" }] : [], total: 201, pageSize: 100 };
    },
  };
  assert.deepEqual(await readPaymentFresh(client, "principal", undefined, "order-fixture"), {
    id: "principal",
  });
  assert.equal(paths.length, 3);
  for (const path of paths) assert.ok(path.includes("orderId=order-fixture"));
});
test("session reset rejects a late body even after response headers arrived", async () => {
  const original = globalThis.fetch;
  let release, started;
  const bodyStarted = new Promise((resolve) => (started = resolve));
  globalThis.fetch = async () => ({
    status: 200,
    ok: true,
    headers: new Headers(),
    json: () => {
      started();
      return new Promise((resolve) => (release = resolve));
    },
  });
  try {
    const client = new AdminClient();
    const pending = client.request("/orders");
    await bodyStarted;
    client.reset();
    release({ privateData: "stale" });
    await assert.rejects(pending, (error) => error.name === "AbortError");
  } finally {
    globalThis.fetch = original;
  }
});
const response = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
test("401 bootstrap supplies CSRF for login; writes use same-origin cookies and no-store", async () => {
  const calls = [];
  let lost = 0;
  const original = globalThis.fetch;
  globalThis.fetch = async (path, options) => {
    calls.push({ path, options });
    return calls.length === 1
      ? response({ error: { code: "AUTH_REQUIRED" } }, 401, { "X-CSRF-Token": "fixture-csrf" })
      : response({ ok: true });
  };
  try {
    const client = new AdminClient(() => lost++);
    await client.request("/auth/login", {
      method: "POST",
      body: { username: "fixture", password: "fixture" },
    });
    assert.equal(calls.length, 2);
    assert.equal(lost, 0);
    assert.equal(calls[1].options.headers.get("X-CSRF-Token"), "fixture-csrf");
    for (const call of calls) {
      assert.equal(call.options.credentials, "same-origin");
      assert.equal(call.options.cache, "no-store");
      assert.equal(call.options.redirect, "error");
    }
  } finally {
    globalThis.fetch = original;
  }
});
test("lost POST results retry exactly one immutable intent, never silently regenerate key/body", async () => {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (path, options) => {
    calls.push({ path, options });
    if (path.endsWith("/me")) return response({}, 200, { "X-CSRF-Token": "fixture" });
    if (calls.length === 2) throw new TypeError("fixture transport failure");
    return response({ replayed: true });
  };
  try {
    const client = new AdminClient();
    const payload = { expectedStatus: "shipping", note: "original" };
    const intent = createIntent("/orders/mock/deliver", payload);
    payload.note = "changed";
    await assert.rejects(
      sendIntent(client, intent),
      (error) => error instanceof AdminApiError && error.code === "RESULT_UNKNOWN",
    );
    await sendIntent(client, intent);
    assert.equal(
      calls[1].options.headers.get("Idempotency-Key"),
      calls[2].options.headers.get("Idempotency-Key"),
    );
    assert.equal(calls[1].options.body, calls[2].options.body);
    assert.equal(JSON.parse(calls[2].options.body).note, "original");
    assert.equal(calls.length, 3);
  } finally {
    globalThis.fetch = original;
  }
});
test("current rights are surfaced without retry; errors retain allowed fields only", async () => {
  const original = globalThis.fetch;
  let calls = 0;
  const lost = [];
  globalThis.fetch = async () => {
    calls++;
    return response(
      {
        error: {
          code: "FORBIDDEN",
          fieldErrors: { reason: "Bắt buộc", raw: { secret: "discard" } },
          current: { stockQty: 7, token: "discard" },
        },
      },
      403,
      { "X-Request-ID": "fixture-id" },
    );
  };
  try {
    await assert.rejects(
      new AdminClient((status) => lost.push(status)).request("/orders"),
      (error) => {
        assert.equal(error.status, 403);
        assert.deepEqual(error.fields, { reason: "Bắt buộc" });
        assert.equal(error.currentStockQty, 7);
        assert.equal(error.requestId, "fixture-id");
        assert.ok(!JSON.stringify(error).includes("discard"));
        return true;
      },
    );
    assert.equal(calls, 1);
    assert.deepEqual(lost, [403]);
  } finally {
    globalThis.fetch = original;
  }
});
test("caller abort and session reset cancel reads; requests cannot escape admin prefix", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (_path, { signal }) =>
    new Promise((_, reject) =>
      signal.addEventListener("abort", () => reject(signal.reason), { once: true }),
    );
  try {
    const client = new AdminClient();
    const read = client.request("/orders");
    client.reset();
    await assert.rejects(read, (error) => error.name === "AbortError");
    for (const path of [
      "https://other.invalid",
      "/../../prices",
      "/%2e%2e/prices",
      "/orders#token",
      "/orders\\x",
    ])
      await assert.rejects(client.request(path), TypeError);
  } finally {
    globalThis.fetch = original;
  }
});
test("session projection discards credentials and validates live role/permission shape", () => {
  const value = {
    user: { id: "fixture", username: "owner", role: "owner", passwordHash: "discard" },
    permissions: { canConfirmBank: true },
    sessionExpiresAt: "2026-11-17T12:00:00Z",
    csrfToken: "discard",
  };
  assert.ok(!JSON.stringify(parseSession(value)).includes("discard"));
  assert.throws(() => parseSession({ ...value, user: { ...value.user, role: "admin" } }));
  assert.throws(() => parseSession({ ...value, permissions: { canConfirmBank: "true" } }));
});
