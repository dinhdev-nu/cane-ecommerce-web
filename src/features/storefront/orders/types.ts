import type { OrderResult } from "../checkout/types";

export type OrderStatus = OrderResult["order"]["status"];
export type GuestOrder = {
  order: {
    orderNumber: string;
    status: OrderStatus;
    paymentStatus: OrderResult["order"]["paymentStatus"];
    fulfillmentMethod: "pickup" | "delivery";
    items: {
      name: string;
      unitLabel: string;
      quantity: number;
      unitPriceVnd: number;
      lineTotalVnd: number;
    }[];
    recipient: { name: string; phoneMasked: string };
    addressSummary: string | null;
    totals: { subtotalVnd: number; shippingFeeVnd: number; totalVnd: number };
    deliveryIssue: boolean;
    cancelRequested: boolean;
    cancelKind: "before_handover" | "delivery_failed" | null;
    bankConfirmationMode: "manual" | "auto" | null;
    paymentReminderAt: string | null;
    expiresAt: string | null;
  };
  timeline: { at: string; label: string }[];
  bankInstructions: OrderResult["bankInstructions"];
  support: { phone: string | null; zaloUrl: string | null } | null;
};
export type OrderSession = { id: string; token: string; startedAt: number };
export type CancelState =
  { state: "idle" | "sending" | "sent" } | { state: "error"; error: "conflict" | "unconfirmed" };
export type CancelResult = { orderNumber: string; cancelRequested: true; requestedAt: string };
