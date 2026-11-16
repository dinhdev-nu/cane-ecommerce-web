import type { GuestOrder } from "../../../src/features/storefront/orders/types";

/** Mock guest DTO only; no production identities or usable tokens. */
export function guestOrder(bank = true): GuestOrder {
  return {
    order: {
      orderNumber: "CANEABC123",
      status: bank ? "awaiting_payment" : "confirmed",
      paymentStatus: "unpaid",
      fulfillmentMethod: "delivery",
      items: [
        {
          name: "Cane Juice · Bottle",
          unitLabel: "Bottle 500 ml",
          quantity: 1,
          unitPriceVnd: 12000,
          lineTotalVnd: 12000,
        },
      ],
      recipient: { name: "MOCK Guest", phoneMasked: "•••• 5982" },
      addressSummary: "Đan Điền",
      totals: { subtotalVnd: 12000, shippingFeeVnd: 15000, totalVnd: 27000 },
      deliveryIssue: false,
      cancelRequested: false,
      cancelKind: null,
      bankConfirmationMode: bank ? "manual" : null,
      paymentReminderAt: bank ? "2026-11-16T08:00:00Z" : null,
      expiresAt: null,
    },
    timeline: [{ at: "2026-11-16T07:00:00Z", label: "Order placed" }],
    bankInstructions: bank
      ? {
          bankCode: "ICB",
          bankName: "MOCK VietinBank",
          accountNo: "0338825982",
          accountName: "MOCK - DO NOT TRANSFER",
          amountVnd: 27000,
          transferContent: "CANEABC123",
        }
      : null,
    support: { phone: "0338825982", zaloUrl: "https://zalo.me/0338825982" },
  };
}
