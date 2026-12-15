export type PaymentMethod = "cod" | "bank_transfer";
export type QuoteInput = {
  items: { sku: string; quantity: number }[];
  fulfillmentMethod: "delivery" | "pickup";
  address: { wardCode: string; line1: string } | null;
  paymentMethod: PaymentMethod;
};
export type Quote = {
  canSubmit: boolean;
  items: {
    sku: string;
    name: string | null;
    quantity: number;
    unitPriceVnd: number | null;
    lineTotalVnd: number | null;
  }[];
  itemErrors: ItemError[];
  fieldErrors: Record<string, string>;
  subtotalVnd: number | null;
  shippingFeeVnd: number | null;
  totalVnd: number | null;
  freeShipRemainingVnd: number | null;
};
export type ItemError = { sku: string; code: string; message: string; available?: number };
export type OrderRequest = QuoteInput & {
  recipient: { name: string; phone: string; email: string };
  note: string | null;
  expectedTotalVnd: number;
};
export const orderStatuses = [
  "awaiting_payment",
  "confirmed",
  "preparing",
  "ready_for_pickup",
  "shipping",
  "completed",
  "cancelled",
] as const;
export const paymentStatuses = ["unpaid", "paid", "refund_pending", "refunded"] as const;
export type OrderResult = {
  order: {
    orderNumber: string;
    status: (typeof orderStatuses)[number];
    paymentStatus: (typeof paymentStatuses)[number];
    fulfillmentMethod: "delivery" | "pickup";
    subtotalVnd: number;
    shippingFeeVnd: number;
    totalVnd: number;
    bankConfirmationMode: "manual" | "auto" | null;
    paymentReminderAt: string | null;
    expiresAt: string | null;
  };
  viewUrl: string | null;
  bankInstructions: {
    bankCode: string;
    bankName: string;
    accountNo: string;
    accountName: string;
    amountVnd: number;
    transferContent: string;
  } | null;
};
export type CheckoutForm = {
  name: string;
  phone: string;
  email: string;
  note: string;
  fulfillmentMethod: "delivery" | "pickup";
  wardCode: string;
  line1: string;
  paymentMethod: PaymentMethod;
};
