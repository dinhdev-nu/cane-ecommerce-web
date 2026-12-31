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
const { tokenFromFragment, sessionFromFragment, canPoll, canRequestCancel } =
  await import("../../../src/features/storefront/orders/session.ts");
const { parseGuestOrder, parseCancelResult } =
  await import("../../../src/features/storefront/orders/schema.ts");
const { formatOrderTime, orderItemName, orderUnitLabel, timelineLabel, timelineMarker } =
  await import("../../../src/features/storefront/orders/order-labels.ts");
const { guestRequest, GuestApiError } = await import("../../../src/services/http/guest-client.ts");
const { guestOrder } = await import("../../fixtures/storefront/order-data.ts");
hook.deregister();

test("order copy preserves saved sizes and unknown labels when localizing known values", () => {
  assert.equal(orderItemName("Cane Juice · Bottle", "vi"), "Nước mía · Chai");
  assert.equal(orderUnitLabel("Bottle 500 ml", "vi"), "Chai 500 ml");
  assert.equal(orderUnitLabel("Cup 500 ml (with ice)", "vi"), "Ly 500 ml (có đá)");
  assert.equal(timelineLabel("Order placed", "vi"), "Đã đặt hàng");
  assert.equal(orderItemName("Cane Juice · Bottle", "en"), "Cane Juice · Bottle");
  assert.equal(orderUnitLabel("Bottle 500 ml", "en"), "Bottle 500 ml");
  assert.equal(timelineLabel("Order placed", "en"), "Order placed");
  for (const locale of ["vi", "en"]) {
    assert.equal(orderItemName("Seasonal pack", locale), "Seasonal pack");
    assert.equal(orderUnitLabel("Box 150 g", locale), "Box 150 g");
    assert.equal(timelineLabel("New event", locale), "New event");
  }
});

test("history distinguishes active preparation and closure from recorded milestones", () => {
  assert.equal(timelineMarker("Preparing order", "preparing"), "clock");
  assert.equal(timelineMarker("Preparing order", "shipping"), "check");
  assert.equal(timelineMarker("Preparing order", "cancelled"), "check");
  for (const label of ["Order cancelled", "Delivery closed"]) {
    assert.equal(timelineMarker(label, "cancelled"), "dot");
    assert.notEqual(timelineLabel(label, "vi"), label);
    assert.equal(timelineLabel(label, "en"), label);
  }
  assert.equal(timelineMarker("Cancellation requested", "preparing"), "check");
  assert.equal(timelineMarker("Refund recorded", "cancelled"), "check");
  assert.equal(timelineMarker("Order completed", "completed"), "check");
});

test("VI and EN use Vietnam midnight even on a device in Los Angeles", (t) => {
  const original = process.env.TZ;
  t.after(() => {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  });
  process.env.TZ = "America/Los_Angeles";
  const before = "2026-12-31T16:59:59Z";
  const midnight = "2026-12-31T17:00:00Z";
  assert.equal(formatOrderTime(before, "vi"), "23:59 · 31/12/2026");
  assert.equal(formatOrderTime(midnight, "vi"), "00:00 · 01/01/2027");
  assert.match(formatOrderTime(before, "en"), /^12\/31\/2026, 11:59:59\sPM$/);
  assert.match(formatOrderTime(midnight, "en"), /^1\/1\/2027, 12:00:00\sAM$/);
});

test("fragments are strict and session identities never contain the token", () => {
  assert.equal(tokenFromFragment("#t=mock.private.token"), "mock.private.token");
  for (const input of ["", "?t=abc", "#t=a&x=b", "#t=a&t=b", "#t=" + "a".repeat(513), "#t=a%20b"])
    assert.equal(tokenFromFragment(input), null);
  const a = sessionFromFragment("#t=mock.private.token"),
    b = sessionFromFragment("#t=mock.private.token");
  assert.notEqual(a.id, b.id);
  assert.ok(!a.id.includes(a.token));
});
test("poll is awaiting only, visible and bounded to five minutes; cancellation is a request", () => {
  assert.equal(canPoll("awaiting_payment", 100, 299999, true), true);
  for (const args of [
    ["awaiting_payment", 100, 300100, true],
    ["confirmed", 100, 200, true],
    ["awaiting_payment", 100, 200, false],
    ["awaiting_payment", 100, 50, true],
  ])
    assert.equal(canPoll(...args), false);
  for (const status of ["awaiting_payment", "confirmed", "preparing", "ready_for_pickup"]) {
    assert.equal(canRequestCancel(status, false), true);
    assert.equal(canRequestCancel(status, true), false);
  }
  for (const status of ["shipping", "completed", "cancelled"])
    assert.equal(canRequestCancel(status, false), false);
});
test("guest projection strips extra fields and checks amounts, banks and cancellation kind", () => {
  const input = guestOrder();
  input.order.recipient.email = "secret@example.invalid";
  input.rawReceipt = "SECRET";
  const parsed = parseGuestOrder(input);
  assert.ok(!JSON.stringify(parsed).includes("SECRET"));
  assert.equal(parsed.order.recipient.email, undefined);
  const bad = structuredClone(input);
  bad.order.items[0].lineTotalVnd++;
  assert.throws(() => parseGuestOrder(bad));
  const expired = guestOrder();
  expired.order.status = "confirmed";
  assert.throws(() => parseGuestOrder(expired));
  const mismatch = guestOrder();
  mismatch.bankInstructions.amountVnd++;
  assert.throws(() => parseGuestOrder(mismatch));
  const cancelled = guestOrder(false);
  cancelled.order.status = "cancelled";
  assert.throws(() => parseGuestOrder(cancelled));
  cancelled.order.cancelKind = "before_handover";
  assert.equal(parseGuestOrder(cancelled).order.cancelKind, "before_handover");
  assert.deepEqual(
    parseCancelResult({
      orderNumber: "CANEABC123",
      cancelRequested: true,
      requestedAt: "2026-11-16T07:00:00Z",
    }),
    { orderNumber: "CANEABC123", cancelRequested: true, requestedAt: "2026-11-16T07:00:00Z" },
  );
});
test("private transport uses Bearer only, omits cookies and redacts network errors", async () => {
  const original = globalThis.fetch;
  let seen;
  try {
    globalThis.fetch = async (url, options) => {
      seen = { url, options };
      return new Response(JSON.stringify(guestOrder()));
    };
    await guestRequest("/guest/order", "secret-token");
    assert.equal(seen.url, "/api/v1/guest/order");
    assert.equal(seen.options.headers.Authorization, "Bearer secret-token");
    assert.equal(seen.options.credentials, "omit");
    assert.equal(seen.options.cache, "no-store");
    assert.equal(seen.options.referrerPolicy, "no-referrer");
    assert.equal(seen.options.redirect, "error");
    globalThis.fetch = async () => {
      throw new Error("secret-token provider URL");
    };
    await assert.rejects(
      guestRequest("/guest/order", "secret-token"),
      (error) => error instanceof GuestApiError && !error.message.includes("secret-token"),
    );
  } finally {
    globalThis.fetch = original;
  }
});
