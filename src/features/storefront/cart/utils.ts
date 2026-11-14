import type { CartState } from "./types";

export function getCartQuantity(lines: CartState): number {
  return lines.reduce((quantity, line) => quantity + line.quantity, 0);
}
