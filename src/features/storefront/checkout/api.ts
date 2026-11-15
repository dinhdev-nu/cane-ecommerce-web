import { publicPost, PublicWriteError } from "@/services/http/public-write";
import { fieldErrors, itemErrors, parseOrderResult, parseQuote } from "./schema";
import { object } from "@/services/http/json";
import type { ItemError, OrderRequest, Quote, QuoteInput } from "./types";

export class CheckoutError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;
  readonly items: ItemError[];
  readonly quote: Quote | null;
  readonly requestId: string | null;
  readonly retryAfter: number;
  constructor(
    status: number,
    code: string,
    fields: Record<string, string>,
    items: ItemError[],
    quote: Quote | null,
    requestId: string | null,
    retryAfter: number,
  ) {
    super("Checkout could not be confirmed.");
    this.name = "CheckoutError";
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.items = items;
    this.quote = quote;
    this.requestId = requestId;
    this.retryAfter = retryAfter;
  }
}
export function checkoutError(error: unknown): CheckoutError {
  if (error instanceof CheckoutError) return error;
  if (error instanceof PublicWriteError) {
    try {
      const detail = object(object(error.detail).error);
      if (typeof detail.code !== "string") throw new TypeError("Invalid error code");
      return new CheckoutError(
        error.status,
        detail.code,
        fieldErrors(detail.fieldErrors),
        itemErrors(detail.itemErrors, true),
        detail.code === "QUOTE_CHANGED" ? parseQuote(detail.quote) : null,
        error.requestId,
        error.retryAfter,
      );
    } catch {
      return new CheckoutError(
        0,
        "UNKNOWN_RESULT",
        {},
        [],
        null,
        error.requestId,
        error.retryAfter,
      );
    }
  }
  return new CheckoutError(0, "UNKNOWN_RESULT", {}, [], null, null, 0);
}
export async function getQuote(input: QuoteInput, signal?: AbortSignal) {
  return parseQuote(await publicPost("/checkout/quote", input, { signal }));
}
export async function placeOrder(body: OrderRequest, key: string) {
  try {
    return parseOrderResult(await publicPost("/orders", body, { key, timeoutMs: 15_000 }));
  } catch (error) {
    throw checkoutError(error);
  }
}
