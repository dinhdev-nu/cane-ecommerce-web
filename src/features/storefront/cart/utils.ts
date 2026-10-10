import type { Product, ProductId } from "../catalog/types";
import type { CartState } from "./types";

export function getCartQuantity(lines: CartState): number {
  return lines.reduce((quantity, line) => quantity + line.quantity, 0);
}

export function getCartSummary(
  lines: CartState,
  products: ReadonlyMap<ProductId, Pick<Product, "priceCents">>,
) {
  let subtotalCents = 0;
  let unpricedQuantity = 0;
  for (const line of lines) {
    const price = products.get(line.productId)?.priceCents;
    if (price == null) unpricedQuantity += line.quantity;
    else subtotalCents += price * line.quantity;
  }
  return { subtotalCents, unpricedQuantity };
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatPrice(cents: number): string {
  return usd.format(cents / 100);
}
