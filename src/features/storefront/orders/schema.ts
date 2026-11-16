import { isVnd } from "@/lib/money";
import { boolean, nullableText, object } from "@/services/http/json";
import { parseOrderResult } from "../checkout/schema";
import type { CancelResult, GuestOrder } from "./types";

function text(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new TypeError("Invalid order text");
  return value;
}
function date(value: unknown): string {
  const result = text(value);
  if (!result.endsWith("Z") || !Number.isFinite(Date.parse(result)))
    throw new TypeError("Invalid order timestamp");
  return result;
}
function money(value: unknown): number {
  if (!isVnd(value)) throw new TypeError("Invalid order amount");
  return value;
}
export function parseGuestOrder(value: unknown): GuestOrder {
  const root = object(value),
    row = object(root.order),
    totals = object(row.totals);
  // Reuse the existing explicit status/money/bank contract; no viewUrl is accepted from this API.
  const base = parseOrderResult({
    order: { ...row, ...totals },
    bankInstructions: root.bankInstructions,
    viewUrl: null,
  });
  if (
    !Array.isArray(row.items) ||
    row.items.length < 1 ||
    row.items.length > 9 ||
    !Array.isArray(root.timeline)
  )
    throw new TypeError("Invalid guest order collection");
  const items = row.items.map((value) => {
    const item = object(value);
    if (
      typeof item.quantity !== "number" ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 2147483647
    )
      throw new TypeError("Invalid order quantity");
    const result = {
      name: text(item.name),
      unitLabel: text(item.unitLabel),
      quantity: item.quantity,
      unitPriceVnd: money(item.unitPriceVnd),
      lineTotalVnd: money(item.lineTotalVnd),
    };
    if (BigInt(result.quantity) * BigInt(result.unitPriceVnd) !== BigInt(result.lineTotalVnd))
      throw new TypeError("Inconsistent order line");
    return result;
  });
  if (
    items.reduce((sum, item) => sum + BigInt(item.lineTotalVnd), BigInt(0)) !==
    BigInt(base.order.subtotalVnd)
  )
    throw new TypeError("Inconsistent order subtotal");
  const recipient = object(row.recipient),
    support = root.support === null ? null : object(root.support);
  const cancelKind = row.cancelKind;
  if (cancelKind !== null && cancelKind !== "before_handover" && cancelKind !== "delivery_failed")
    throw new TypeError("Invalid cancellation kind");
  if ((base.order.status === "cancelled") !== (cancelKind !== null))
    throw new TypeError("Inconsistent order closure");
  if (
    base.order.status !== "awaiting_payment" &&
    (base.order.paymentReminderAt || base.order.expiresAt || base.bankInstructions)
  )
    throw new TypeError("Unexpected payment instructions");
  if (
    (base.order.bankConfirmationMode === "manual" && base.order.expiresAt) ||
    (base.order.bankConfirmationMode === "auto" && base.order.paymentReminderAt)
  )
    throw new TypeError("Inconsistent payment deadline");
  return {
    order: {
      orderNumber: base.order.orderNumber,
      status: base.order.status,
      paymentStatus: base.order.paymentStatus,
      fulfillmentMethod: base.order.fulfillmentMethod,
      items,
      recipient: { name: text(recipient.name), phoneMasked: text(recipient.phoneMasked) },
      addressSummary: nullableText(row.addressSummary),
      totals: {
        subtotalVnd: base.order.subtotalVnd,
        shippingFeeVnd: base.order.shippingFeeVnd,
        totalVnd: base.order.totalVnd,
      },
      deliveryIssue: boolean(row.deliveryIssue),
      cancelRequested: boolean(row.cancelRequested),
      cancelKind,
      bankConfirmationMode: base.order.bankConfirmationMode,
      paymentReminderAt: base.order.paymentReminderAt,
      expiresAt: base.order.expiresAt,
    },
    timeline: root.timeline.map((value) => {
      const event = object(value);
      return { at: date(event.at), label: text(event.label) };
    }),
    bankInstructions: base.bankInstructions,
    support: support
      ? { phone: nullableText(support.phone), zaloUrl: nullableText(support.zaloUrl) }
      : null,
  };
}
export function parseCancelResult(value: unknown): CancelResult {
  const row = object(value),
    number = text(row.orderNumber);
  if (!/^CANE[A-Z0-9]{6}$/.test(number) || row.cancelRequested !== true)
    throw new TypeError("Invalid cancellation response");
  return { orderNumber: number, cancelRequested: true, requestedAt: date(row.requestedAt) };
}
