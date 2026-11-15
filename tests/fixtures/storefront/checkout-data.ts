import type { OrderRequest, QuoteInput } from "../../../src/features/storefront/checkout/types";

/** Test fixtures only. This bank account is MOCK and must never receive a transfer. */
export const checkoutShop = {
  storeName: "MOCK Cane Shop",
  address: "MOCK Xóm Kênh, Đan Điền, Huế",
  openingHours: "08:00–20:00",
  pickupGuidance: "Collect at the counter and provide the order number.",
  acceptingOrders: true,
  enabledPaymentMethods: ["cod", "bank_transfer"],
  bankConfirmationMode: "manual",
  deliveryEnabled: true,
  shippingFeeVnd: 15000,
  freeShipThresholdVnd: 100000,
  maxQtyPerSku: 99,
  deliveryZones: [
    { wardCode: "19885", name: "Đan Điền", allowNear: true },
    { wardCode: "19753", name: "Phú Xuân", allowNear: false },
  ],
  support: { phone: "0338825982", zaloUrl: "https://zalo.me/0338825982" },
};
export function checkoutQuote(input: QuoteInput, unitPrice = 12000) {
  const items = input.items.map((item) => ({
    ...item,
    name: "Cane Juice · Bottle",
    unitPriceVnd: unitPrice,
    lineTotalVnd: item.quantity * unitPrice,
  }));
  const subtotalVnd = items.reduce((sum, item) => sum + item.lineTotalVnd, 0);
  const shippingFeeVnd = input.fulfillmentMethod === "pickup" || subtotalVnd >= 100000 ? 0 : 15000;
  return {
    canSubmit: true,
    items,
    itemErrors: [],
    fieldErrors: {},
    subtotalVnd,
    shippingFeeVnd,
    totalVnd: subtotalVnd + shippingFeeVnd,
    freeShipRemainingVnd:
      input.fulfillmentMethod === "pickup" ? null : Math.max(0, 100000 - subtotalVnd),
  };
}
export function checkoutResult(input: OrderRequest, origin: string) {
  const bank = input.paymentMethod === "bank_transfer";
  const quote = checkoutQuote(input);
  return {
    order: {
      orderNumber: "CANEABC123",
      status: bank ? "awaiting_payment" : "confirmed",
      paymentStatus: "unpaid",
      fulfillmentMethod: input.fulfillmentMethod,
      subtotalVnd: quote.subtotalVnd,
      shippingFeeVnd: quote.shippingFeeVnd,
      totalVnd: quote.totalVnd,
      bankConfirmationMode: bank ? "manual" : null,
      paymentReminderAt: bank ? "2026-11-15T07:00:00Z" : null,
      expiresAt: null,
    },
    viewUrl: `${origin}/orders/view#t=mock.private.token`,
    bankInstructions: bank
      ? {
          bankCode: "ICB",
          bankName: "MOCK VietinBank",
          accountNo: "0338825982",
          accountName: "MOCK CANE",
          amountVnd: quote.totalVnd,
          transferContent: "CANEABC123",
        }
      : null,
  };
}
