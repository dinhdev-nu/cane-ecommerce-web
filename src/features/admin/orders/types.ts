export const orderStatuses = [
  "awaiting_payment",
  "confirmed",
  "preparing",
  "shipping",
  "ready_for_pickup",
  "completed",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];
export type PaymentStatus = "unpaid" | "paid" | "refund_pending" | "refunded";
export type Page<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  serverTime: string;
};
export type OrderFilters = {
  status?: string;
  paymentStatus?: string;
  fulfillmentMethod?: string;
  paymentMethod?: string;
  deliveryIssue?: string;
  cancelRequested?: string;
  search?: string;
};
export type OrderSummary = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: "cod" | "bank_transfer";
  fulfillmentMethod: "delivery" | "pickup";
  recipient: { name: string | null };
  totalVnd: number;
  deliveryIssue: boolean;
  cancelRequested: boolean;
  cancelKind: "before_handover" | "delivery_failed" | null;
  createdAt: string;
  updatedAt: string;
};
export type Failure = {
  id: string;
  orderId: string | null;
  eventId: string;
  paymentId: string | null;
  kind: string;
  channel: string;
  attempts: number;
  exhaustedAt: string;
  lastError: string | null;
};
export type OrdersPage = Page<OrderSummary> & {
  notificationFailures?: { total: number; items: Failure[] };
};
export type OrderItem = {
  sku: string;
  name: string;
  unitLabel: string;
  unitPriceVnd: number;
  quantity: number;
  lineTotalVnd: number;
  deliveryScope: string;
};
export type BankReceipt = {
  bankCode: string;
  accountNo: string;
  transferContent: string;
  transactionAt: string;
};
export type Payment = {
  id: string;
  orderId: string | null;
  method: "cash" | "bank";
  amountVnd: number;
  status: "succeeded" | "refunded";
  appliedToOrder: boolean;
  orderLinkVerified: boolean;
  reference: string | null;
  bankReceipt: BankReceipt | null;
  needsReview: boolean;
  note: string | null;
  confirmedBy: string;
  confirmedAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  refundedAt: string | null;
  refundReference: string | null;
};
export type OrderDetail = {
  order: Omit<OrderSummary, "recipient" | "cancelRequested"> & {
    recipient: { name: string | null; phone: string | null; email: string | null };
    address: { wardCode: string; wardName: string; line1: string | null } | null;
    storeSnapshot: {
      name: string;
      address: string;
      openingHours: string;
      pickupGuidance: string;
    } | null;
    note: string | null;
    subtotalVnd: number;
    shippingFeeVnd: number;
    bankConfirmationMode: "manual" | "auto" | null;
    paymentReminderAt: string | null;
    expiresAt: string | null;
    bankInstructions:
      | ({ bankName: string; amountVnd: number; accountName: string } & Omit<
          BankReceipt,
          "transactionAt"
        >)
      | null;
    deliveryIssueReason: string | null;
    cancelRequestedAt: string | null;
    cancelRequestNote: string | null;
    cancelReason: string | null;
    cancelledAt: string | null;
    linkVersion: number;
    linkExpiresAt: string;
  };
  items: OrderItem[];
  timeline: {
    id: string;
    kind: string;
    fromStatus: string | null;
    toStatus: string | null;
    actor: string;
    label: string;
    note: string | null;
    createdAt: string;
  }[];
  principalPayment: {
    id: string;
    method: string;
    amountVnd: number;
    status: string;
    confirmedAt: string;
    refundedAt: string | null;
  } | null;
  extraPayments?: Payment[];
  permissions: {
    canConfirmBank: boolean;
    canCancel: boolean;
    canCloseDeliveryIssue: boolean;
    canRefund: boolean;
    canResendLink: boolean;
  };
};
