import type { CartAction, CartState } from "./types";

/** Call per provider instance so SSR requests never share mutable cart state. */
export function createCartState(): CartState {
  return [];
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "add": {
      const line = state.find((item) => item.productId === action.productId);
      if (!line) return [...state, { productId: action.productId, quantity: 1 }];
      if (!Number.isSafeInteger(line.quantity + 1)) return state;
      return state.map((item) =>
        item.productId === action.productId
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      );
    }
    case "set-quantity": {
      if (!Number.isSafeInteger(action.quantity) || action.quantity < 0) {
        return state;
      }
      if (action.quantity === 0) {
        return state.filter((item) => item.productId !== action.productId);
      }
      return state.map((item) =>
        item.productId === action.productId
          ? { ...item, quantity: action.quantity }
          : item,
      );
    }
    case "remove":
      return state.filter((item) => item.productId !== action.productId);
    case "clear":
      return [];
  }
}
