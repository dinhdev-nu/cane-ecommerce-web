import { isVnd, lineAmount } from "@/lib/money";
import type { CartState } from "./types";
import type { Prices } from "../catalog/prices-schema";

/** Unknown means the entire subtotal is unknown; a partial total must never look complete. */
export function cartSubtotal(lines: CartState, prices: Prices | undefined): number | null {
  if (!lines.length) return 0;
  if (!prices) return null;
  const bySku = new Map(prices.items.map((item) => [item.sku, item.priceVnd]));
  let total = 0;
  for (const line of lines) {
    const amount = lineAmount(bySku.get(line.productId), line.quantity);
    if (amount === null || !isVnd(total + amount)) return null;
    total += amount;
  }
  return total;
}
