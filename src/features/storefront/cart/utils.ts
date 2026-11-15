import type { CartState } from "./types";

/** Derived count only; persisted line quantities remain safe integer numbers. */
export function getCartQuantity(lines: CartState): bigint {
  return lines.reduce((quantity, line) => quantity + BigInt(line.quantity), BigInt(0));
}
