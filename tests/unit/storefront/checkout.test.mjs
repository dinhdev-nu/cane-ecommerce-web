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
const { parseQuote, parseOrderResult, orderViewHref } =
  await import("../../../src/features/storefront/checkout/schema.ts");
const { emptyForm, validateDetails, quoteInput, orderRequest } =
  await import("../../../src/features/storefront/checkout/form.ts");
const { checkoutError } = await import("../../../src/features/storefront/checkout/api.ts");
const { publicPost, PublicWriteError } = await import("../../../src/services/http/public-write.ts");
const { createCartStore } = await import("../../../src/features/storefront/cart/store.ts");
const { checkoutQuote } = await import("../../fixtures/storefront/checkout-data.ts");
hook.deregister();
const quote = {
  canSubmit: true,
  items: [
    { sku: "cane-tea", name: "Cane Tea", quantity: 2, unitPriceVnd: 35000, lineTotalVnd: 70000 },
  ],
  itemErrors: [],
  fieldErrors: {},
  subtotalVnd: 70000,
  shippingFeeVnd: 15000,
  totalVnd: 85000,
  freeShipRemainingVnd: 30000,
};
const result = {
  order: {
    orderNumber: "CANEABC123",
    status: "confirmed",
    paymentStatus: "unpaid",
    fulfillmentMethod: "delivery",
    subtotalVnd: 70000,
    shippingFeeVnd: 15000,
    totalVnd: 85000,
    bankConfirmationMode: null,
    paymentReminderAt: null,
    expiresAt: null,
  },
  viewUrl: "https://shop.example/orders/view#t=abc.def",
  bankInstructions: null,
};

test("quote does not accept partial, unsafe, incoherent or stale-looking readiness", () => {
  assert.deepEqual(parseQuote(quote), quote);
  for (const patch of [
    { totalVnd: 85001 },
    { subtotalVnd: 1 },
    { shippingFeeVnd: 1.5 },
    { totalVnd: null },
    { fieldErrors: { shop: "Paused" } },
    { itemErrors: [{ sku: "cane-tea", code: "INSUFFICIENT_STOCK", message: "No stock" }] },
  ])
    assert.throws(() => parseQuote({ ...quote, ...patch }));
  const unknown = {
    ...quote,
    canSubmit: false,
    items: [{ sku: "missing", name: null, quantity: 1, unitPriceVnd: null, lineTotalVnd: null }],
    subtotalVnd: null,
    totalVnd: null,
    freeShipRemainingVnd: null,
  };
  assert.equal(parseQuote(unknown).totalVnd, null);
  assert.throws(() => parseQuote({ ...quote, items: [...quote.items, ...quote.items] }));
  assert.throws(() =>
    parseQuote({
      ...quote,
      items: [{ ...quote.items[0], lineTotalVnd: Number.MAX_SAFE_INTEGER + 1 }],
    }),
  );
});
test("order result preserves replay states and blocks mismatched bank instructions and unsafe view links", () => {
  assert.equal(
    parseOrderResult({
      ...result,
      order: { ...result.order, status: "cancelled", paymentStatus: "refund_pending" },
    }).order.paymentStatus,
    "refund_pending",
  );
  assert.equal(orderViewHref(result.viewUrl, "https://shop.example"), "/orders/view#t=abc.def");
  for (const url of [
    "javascript:alert(1)",
    "https://evil.example/orders/view#t=abc",
    "https://shop.example/orders/view?t=abc#t=abc",
    "https://shop.example/other#t=abc",
    "https://user:pass@shop.example/orders/view#t=abc",
  ])
    assert.equal(orderViewHref(url, "https://shop.example"), undefined);
  assert.throws(() => parseOrderResult({ ...result, order: { ...result.order, totalVnd: 1 } }));
  assert.throws(() =>
    parseOrderResult({
      ...result,
      bankInstructions: {
        bankCode: "MOCK",
        bankName: "MOCK",
        accountNo: "0000000000",
        accountName: "MOCK",
        amountVnd: 85000,
        transferContent: "CANEABC123",
      },
    }),
  );
});
test("pickup normalizes address to null; recipient and optional note stay outside quote input", () => {
  const form = {
    ...emptyForm(),
    fulfillmentMethod: "pickup",
    name: "  Test  ",
    phone: "0338 825 982",
    email: " TEST@EXAMPLE.INVALID ",
    note: "  ",
    line1: "Old delivery address",
    wardCode: "OLD",
  };
  assert.deepEqual(validateDetails(form), {});
  const input = quoteInput(form, [{ productId: "cane-tea", quantity: 2 }]);
  assert.equal(input.address, null);
  assert.equal("recipient" in input, false);
  const preview = parseQuote(checkoutQuote(input));
  assert.equal(preview.shippingFeeVnd, 0);
  assert.equal(preview.freeShipRemainingVnd, 76000);
  const request = orderRequest(form, input, 70000);
  assert.deepEqual(request.recipient, {
    name: "Test",
    phone: "0338825982",
    email: "test@example.invalid",
  });
  assert.equal(request.note, null);
  assert.ok(validateDetails({ ...form, email: "invalid" })["recipient.email"]);
});
test("successful request consumes purchased quantities without deleting subsequently added items", () => {
  const storage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const store = createCartStore(["cane-tea", "cane-candy"], storage);
  const actions = store.getState().actions;
  actions.addItem("cane-tea");
  const purchased = store.getState().lines;
  actions.addItem("cane-tea");
  actions.addItem("cane-candy");
  actions.consumePurchased(purchased);
  assert.deepEqual(store.getState().lines, [
    { productId: "cane-tea", quantity: 1 },
    { productId: "cane-candy", quantity: 1 },
  ]);
});
test("public write retains exact key/body, credentials omission and controlled Retry-After", async () => {
  const original = globalThis.fetch;
  let seen;
  globalThis.fetch = async (url, options) => {
    seen = { url, options };
    return new Response(
      JSON.stringify({ error: { code: "REQUEST_IN_PROGRESS", fieldErrors: {}, itemErrors: [] } }),
      { status: 409, headers: { "Retry-After": "2", "X-Request-ID": "safe-reference" } },
    );
  };
  try {
    const body = { items: [{ sku: "cane-tea", quantity: 1 }], expectedTotalVnd: 35000 };
    await assert.rejects(publicPost("/orders", body, { key: "stable-random-key" }), (error) => {
      assert.ok(error instanceof PublicWriteError);
      const failure = checkoutError(error);
      assert.equal(failure.code, "REQUEST_IN_PROGRESS");
      assert.equal(failure.retryAfter, 2);
      return true;
    });
    assert.equal(seen.options.headers["Idempotency-Key"], "stable-random-key");
    assert.equal(seen.options.body, JSON.stringify(body));
    assert.equal(seen.options.credentials, "omit");
    assert.equal(seen.options.cache, "no-store");
    assert.equal(checkoutError(new TypeError("Network")).code, "UNKNOWN_RESULT");
  } finally {
    globalThis.fetch = original;
  }
});
