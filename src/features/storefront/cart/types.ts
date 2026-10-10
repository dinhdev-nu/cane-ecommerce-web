import type { ProductId } from "../catalog/types";

export type CartLine = { productId: ProductId; quantity: number };
export type CartState = readonly CartLine[];

export type CartAction =
  | { type: "add"; productId: ProductId }
  | { type: "set-quantity"; productId: ProductId; quantity: number }
  | { type: "remove"; productId: ProductId }
  | { type: "clear" };
