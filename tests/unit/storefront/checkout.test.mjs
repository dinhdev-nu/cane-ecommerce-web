import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import {
  checkoutField,
  checkoutItemMessage,
  checkoutMessage,
  orderErrorMessage,
} from "../../../src/features/storefront/checkout/messages.ts";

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
const { isAwaitingTransfer, transferPayload } =
  await import("../../../src/features/storefront/commerce/bank-transfer.ts");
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
test("transfer instructions are only actionable while waiting for an unpaid order", () => {
  const waiting = { status: "awaiting_payment", paymentStatus: "unpaid" };
  assert.equal(isAwaitingTransfer(waiting), true);
  for (const paymentStatus of ["paid", "refunded", "refund_pending"])
    assert.equal(isAwaitingTransfer({ ...waiting, paymentStatus }), false);
  for (const status of ["confirmed", "cancelled", "completed"])
    assert.equal(isAwaitingTransfer({ ...waiting, status }), false);
});

test("the VietQR account transfer contains only the order snapshot and a valid CRC", () => {
  const bank = {
    bankCode: "VietinBank",
    bankName: "VietinBank (mock)",
    accountNo: "0000000000",
    accountName: "CANE DEMO",
    amountVnd: 74000,
    transferContent: "CANEXYZ789",
  };
  const expected =
    "00020101021238540010A00000072701240006970415011000000000000208QRIBFTTA53037045405740005802VN62140810CANEXYZ7896304D2F9";
  for (const bankCode of ["VietinBank", " icb ", "970415"])
    assert.equal(transferPayload({ ...bank, bankCode }), expected);
  const another = {
    ...bank,
    bankCode: "970403",
    accountNo: "0011012345678",
    amountVnd: 50000,
    transferContent: "CANEABC123",
  };
  assert.match(
    transferPayload(another),
    /0006970403011300110123456780208QRIBFTTA53037045405500005802VN62140810CANEABC1236304[0-9A-F]{4}$/,
  );
  for (const invalid of [
    { bankCode: "UNKNOWN" },
    { bankCode: "97041" },
    { accountNo: "012-34" },
    { accountNo: "1".repeat(20) },
    { accountNo: "" },
    { amountVnd: 0 },
    { amountVnd: 12.5 },
    { amountVnd: 10_000_000_000_000 },
    { transferContent: "other" },
  ])
    assert.equal(transferPayload({ ...bank, ...invalid }), null);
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
test("checkout catches malformed email domains in the page language before native validation", () => {
  const emailError = (email, locale) =>
    validateDetails({ ...emptyForm(), email }, locale)["recipient.email"];
  assert.equal(emailError("a@b..com", "vi"), "Nhập đủ địa chỉ email, ví dụ minhan@example.com.");
  assert.equal(emailError("a@-b.com", "en"), "Enter a valid email for order updates.");
  assert.equal(emailError("guest+order@cane-shop.example", "vi"), undefined);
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

test("checkout errors use the active language for codes, text and item issues", () => {
  for (const [input, vi, en] of [
    [
      "SHOP_NOT_ACCEPTING",
      "CANE hiện không nhận đơn hàng mới.",
      "CANE is not accepting new orders right now.",
    ],
    [
      "DELIVERY_NOT_SUPPORTED",
      "CANE chưa giao đến địa chỉ này.",
      "Delivery is not supported in this area.",
    ],
    [
      "Payment method is unavailable.",
      "Phương thức thanh toán này hiện không khả dụng.",
      "Payment method is unavailable.",
    ],
    ["Trường dữ liệu không hợp lệ.", "Thông tin không hợp lệ.", "Invalid field value."],
    [
      "Số điện thoại cần 9–15 chữ số.",
      "Số điện thoại cần 9–15 chữ số.",
      "A phone number must have 9–15 digits.",
    ],
    ["Địa chỉ email không hợp lệ.", "Địa chỉ email không hợp lệ.", "Invalid email address."],
  ]) {
    assert.equal(checkoutMessage("vi", input), vi);
    assert.equal(checkoutMessage("en", input), en);
  }
  assert.equal(checkoutMessage("vi", "New API wording", "INSUFFICIENT_STOCK"), "Không đủ hàng.");
  assert.equal(checkoutMessage("en", "Hết hàng", "ITEM_UNAVAILABLE"), "Item is unavailable.");
  assert.match(
    checkoutMessage("vi", "Quantity exceeds the per-item limit.", "INVALID_INPUT"),
    /Số lượng/,
  );
  assert.match(checkoutMessage("en", "New wording", "OUTSIDE_NEAR_AREA"), /pickup/);
});

test("checkout stock messages distinguish unknown, zero and positive availability in both languages", () => {
  const item = {
    sku: "cane-juice-bottle",
    code: "INSUFFICIENT_STOCK",
    message: "Insufficient stock.",
  };
  for (const [available, vi, en] of [
    [undefined, "Không đủ hàng.", "Insufficient stock."],
    [0, "Đã hết hàng.", "Out of stock."],
    [1, "Chỉ còn 1 sản phẩm.", "Only 1 item left."],
    [2, "Chỉ còn 2 sản phẩm.", "Only 2 items left."],
  ]) {
    assert.equal(checkoutItemMessage("vi", { ...item, available }), vi);
    assert.equal(checkoutItemMessage("en", { ...item, available }), en);
  }
  const unavailable = { ...item, code: "ITEM_UNAVAILABLE", available: 0 };
  const requested = { quantity: 2, unitLabel: "Chai 300 ml" };
  assert.equal(checkoutItemMessage("vi", item, requested), "Không đủ 2 chai.");
  assert.equal(checkoutItemMessage("vi", { ...item, available: 0 }, requested), "Đã hết hàng.");
  assert.equal(
    checkoutItemMessage("en", item, { quantity: 2, unitLabel: "Bottle 300 ml" }),
    "Not enough stock for 2 bottles.",
  );
  assert.equal(
    checkoutItemMessage("en", item, { quantity: 3, unitLabel: "Pouch 100 g" }),
    "Not enough stock for 3 pouches.",
  );
  assert.equal(checkoutItemMessage("vi", unavailable), "Sản phẩm này hiện không có sẵn.");
  assert.equal(checkoutItemMessage("en", unavailable), "Item is unavailable.");
});

test("checkout fields are localized and unknown backend content stays out of the UI", () => {
  assert.equal(checkoutField("en", "recipient.phone"), "Phone number");
  assert.equal(checkoutField("vi", "items[0].sku"), "Sản phẩm 1 · Mã sản phẩm");
  assert.equal(checkoutField("en", "items[1].quantity"), "Item 2 · Quantity");
  assert.equal(checkoutField("vi", "new.api.field"), "Thông tin đơn hàng");
  assert.equal(checkoutField("en", "new.api.field"), "Order details");
  assert.equal(
    checkoutMessage("vi", "Internal error details"),
    "Vui lòng kiểm tra lại thông tin này.",
  );
  assert.equal(checkoutMessage("en", "Lỗi mới", "NEW_CODE"), "Please check this item.");
});

test("order errors distinguish retry, price changes and uncertain results", () => {
  assert.match(orderErrorMessage("vi", "QUOTE_CHANGED", false), /tổng tiền mới/);
  assert.match(orderErrorMessage("en", "REQUEST_IN_PROGRESS", true), /still processing/);
  assert.match(orderErrorMessage("vi", "RATE_LIMITED", true), /chờ/);
  assert.match(orderErrorMessage("en", "SERVICE_UNAVAILABLE", true), /temporarily unavailable/);
  assert.match(orderErrorMessage("vi", "IDEMPOTENCY_MISMATCH", true), /liên hệ CANE/);
  assert.match(orderErrorMessage("en", "UNKNOWN_RESULT", true), /original request/);
  assert.match(orderErrorMessage("vi", "NEW_CODE", false), /Chưa đặt được/);
});
