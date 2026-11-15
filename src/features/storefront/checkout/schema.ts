import { isVnd } from "@/lib/money";
import { boolean, nullableText, object } from "@/services/http/json";
import type { ItemError, OrderResult, Quote } from "./types";

function text(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new TypeError("Invalid checkout text");
  return value;
}
function money(value: unknown): number {
  if (!isVnd(value)) throw new TypeError("Invalid checkout amount");
  return value;
}
function nullableMoney(value: unknown): number | null {
  return value === null ? null : money(value);
}
function integer(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 2147483647)
    throw new TypeError("Invalid checkout quantity");
  return value;
}
function choice<const T extends string>(value: unknown, options: readonly T[]): T {
  if (typeof value !== "string" || !options.includes(value as T))
    throw new TypeError("Invalid checkout state");
  return value as T;
}
function date(value: unknown) {
  const result = nullableText(value);
  if (result !== null && (!result.endsWith("Z") || !Number.isFinite(Date.parse(result))))
    throw new TypeError("Invalid checkout timestamp");
  return result;
}
export function fieldErrors(value: unknown): Record<string, string> {
  const entries = Object.entries(object(value));
  return Object.fromEntries(entries.map(([key, message]) => [key, text(message)]));
}
export function itemErrors(value: unknown, allowAvailable = false): ItemError[] {
  if (!Array.isArray(value)) throw new TypeError("Invalid checkout errors");
  return value.map((entry) => {
    const item = object(entry);
    const result: ItemError = {
      sku: text(item.sku),
      code: text(item.code),
      message: text(item.message),
    };
    if (allowAvailable && item.available !== null && item.available !== undefined) {
      if (
        typeof item.available !== "number" ||
        !Number.isInteger(item.available) ||
        item.available < 0 ||
        item.available > 2147483647
      )
        throw new TypeError("Invalid stock availability");
      result.available = item.available;
    }
    return result;
  });
}
export function parseQuote(value: unknown): Quote {
  const root = object(value);
  if (!Array.isArray(root.items) || !root.items.length || root.items.length > 9)
    throw new TypeError("Invalid quote lines");
  const items = root.items.map((entry) => {
    const line = object(entry);
    return {
      sku: text(line.sku),
      name: nullableText(line.name),
      quantity: integer(line.quantity),
      unitPriceVnd: nullableMoney(line.unitPriceVnd),
      lineTotalVnd: nullableMoney(line.lineTotalVnd),
    };
  });
  if (new Set(items.map((i) => i.sku)).size !== items.length)
    throw new TypeError("Duplicate quote SKU");
  const result: Quote = {
    canSubmit: boolean(root.canSubmit),
    items,
    itemErrors: itemErrors(root.itemErrors),
    fieldErrors: fieldErrors(root.fieldErrors),
    subtotalVnd: nullableMoney(root.subtotalVnd),
    shippingFeeVnd: nullableMoney(root.shippingFeeVnd),
    totalVnd: nullableMoney(root.totalVnd),
    freeShipRemainingVnd: nullableMoney(root.freeShipRemainingVnd),
  };
  let sum = BigInt(0);
  let complete = true;
  for (const line of items) {
    if (line.unitPriceVnd === null || line.lineTotalVnd === null || line.name === null) {
      complete = false;
      continue;
    }
    if (BigInt(line.unitPriceVnd) * BigInt(line.quantity) !== BigInt(line.lineTotalVnd))
      throw new TypeError("Inconsistent quote line");
    sum += BigInt(line.lineTotalVnd);
  }
  if (result.subtotalVnd !== null && (!complete || sum !== BigInt(result.subtotalVnd)))
    throw new TypeError("Inconsistent quote subtotal");
  if (
    result.totalVnd !== null &&
    (result.subtotalVnd === null ||
      result.shippingFeeVnd === null ||
      BigInt(result.subtotalVnd) + BigInt(result.shippingFeeVnd) !== BigInt(result.totalVnd))
  )
    throw new TypeError("Inconsistent quote total");
  if (
    result.canSubmit &&
    (result.totalVnd === null ||
      result.itemErrors.length > 0 ||
      Object.keys(result.fieldErrors).length > 0)
  )
    throw new TypeError("Invalid quote readiness");
  return result;
}
/** Only the configured same-origin guest route may receive a private token. */
export function orderViewHref(value: string | null, origin: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (
      url.origin !== origin ||
      url.pathname !== "/orders/view" ||
      url.search ||
      url.username ||
      url.password ||
      !/^#t=[A-Za-z0-9_.-]+$/.test(url.hash)
    )
      return undefined;
    return `${url.pathname}${url.hash}`;
  } catch {
    return undefined;
  }
}
export function parseOrderResult(value: unknown): OrderResult {
  const root = object(value),
    row = object(root.order);
  const order: OrderResult["order"] = {
    orderNumber: text(row.orderNumber),
    status: choice(row.status, [
      "awaiting_payment",
      "confirmed",
      "preparing",
      "ready_for_pickup",
      "shipping",
      "completed",
      "cancelled",
    ]),
    paymentStatus: choice(row.paymentStatus, ["unpaid", "paid", "refund_pending", "refunded"]),
    fulfillmentMethod: choice(row.fulfillmentMethod, ["delivery", "pickup"]),
    subtotalVnd: money(row.subtotalVnd),
    shippingFeeVnd: money(row.shippingFeeVnd),
    totalVnd: money(row.totalVnd),
    bankConfirmationMode:
      row.bankConfirmationMode === null
        ? null
        : choice(row.bankConfirmationMode, ["manual", "auto"]),
    paymentReminderAt: date(row.paymentReminderAt),
    expiresAt: date(row.expiresAt),
  };
  if (
    !/^CANE[A-Z0-9]{6}$/.test(order.orderNumber) ||
    BigInt(order.subtotalVnd) + BigInt(order.shippingFeeVnd) !== BigInt(order.totalVnd)
  )
    throw new TypeError("Invalid order result");
  const bank = root.bankInstructions === null ? null : object(root.bankInstructions);
  const bankInstructions = bank
    ? {
        bankCode: text(bank.bankCode),
        bankName: text(bank.bankName),
        accountNo: text(bank.accountNo),
        accountName: text(bank.accountName),
        amountVnd: money(bank.amountVnd),
        transferContent: text(bank.transferContent),
      }
    : null;
  if (
    bankInstructions &&
    (order.status !== "awaiting_payment" ||
      bankInstructions.amountVnd !== order.totalVnd ||
      bankInstructions.transferContent !== order.orderNumber)
  )
    throw new TypeError("Invalid bank instructions");
  return { order, viewUrl: nullableText(root.viewUrl), bankInstructions };
}
