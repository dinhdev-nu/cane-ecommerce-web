import type { CartAction, CartState } from "./types";
import type { ProductId } from "../catalog/types";
import { createStore } from "zustand/vanilla";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

export type CartFeedbackState = {
  productId: ProductId;
  sequence: number;
} | null;
export type CartStoreState = {
  lines: CartState;
  feedback: CartFeedbackState;
  actions: {
    addItem: (id: ProductId) => void;
    setQuantity: (id: ProductId, quantity: number) => void;
    removeItem: (id: ProductId) => void;
    clearCart: () => void;
    consumePurchased: (lines: CartState) => void;
    dismissFeedback: (sequence: number) => void;
  };
};

/** Storage is optional: private browsing/quota errors must not disable the cart. */
function safeStorage(storage?: StateStorage): StateStorage {
  return {
    getItem: (key) => {
      try {
        return (storage ?? localStorage).getItem(key);
      } catch {
        return null;
      }
    },
    setItem: (key, value) => {
      try {
        return (storage ?? localStorage).setItem(key, value);
      } catch {
        /* Keep the in-memory cart. */
      }
    },
    removeItem: (key) => {
      try {
        return (storage ?? localStorage).removeItem(key);
      } catch {
        /* Storage may be unavailable. */
      }
    },
  };
}

function restoreLines(value: unknown, productIds: ReadonlySet<ProductId>): CartState {
  if (!value || typeof value !== "object" || !("lines" in value) || !Array.isArray(value.lines))
    return [];
  const quantities = new Map<ProductId, number>();
  for (const line of value.lines) {
    if (
      !line ||
      typeof line !== "object" ||
      !productIds.has(line.productId) ||
      !Number.isSafeInteger(line.quantity) ||
      line.quantity <= 0
    )
      continue;
    const quantity = (quantities.get(line.productId) ?? 0) + line.quantity;
    if (Number.isSafeInteger(quantity)) quantities.set(line.productId, quantity);
  }
  return [...quantities].map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

/** One instance per provider/request. Only IDs and quantities cross reloads. */
export function createCartStore(productIds: readonly ProductId[], storage?: StateStorage) {
  const knownIds = new Set(productIds);
  let sequence = 0;
  return createStore<CartStoreState>()(
    persist(
      (set) => ({
        lines: createCartState(),
        feedback: null,
        actions: {
          addItem: (productId) => {
            if (!knownIds.has(productId)) return;
            set((state) => ({
              lines: cartReducer(state.lines, { type: "add", productId }),
              feedback: { productId, sequence: ++sequence },
            }));
          },
          setQuantity: (productId, quantity) =>
            set((state) => ({
              lines: cartReducer(state.lines, {
                type: "set-quantity",
                productId,
                quantity,
              }),
            })),
          removeItem: (productId) =>
            set((state) => ({
              lines: cartReducer(state.lines, { type: "remove", productId }),
            })),
          clearCart: () => set({ lines: [], feedback: null }),
          consumePurchased: (purchased) =>
            set((state) => ({
              lines: state.lines.flatMap((line) => {
                const quantity =
                  line.quantity -
                  (purchased.find((item) => item.productId === line.productId)?.quantity ?? 0);
                return quantity > 0 ? [{ ...line, quantity }] : [];
              }),
              feedback: null,
            })),
          dismissFeedback: (currentSequence) =>
            set((state) =>
              state.feedback?.sequence === currentSequence ? { feedback: null } : state,
            ),
        },
      }),
      {
        name: "cane-storefront-cart",
        version: 1,
        storage: createJSONStorage(() => safeStorage(storage)),
        partialize: (state) => ({ lines: state.lines }),
        skipHydration: true,
        merge: (saved, current) => ({
          ...current,
          lines: restoreLines(saved, knownIds),
        }),
      },
    ),
  );
}

export type CartStore = ReturnType<typeof createCartStore>;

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
        item.productId === action.productId ? { ...item, quantity: item.quantity + 1 } : item,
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
        item.productId === action.productId ? { ...item, quantity: action.quantity } : item,
      );
    }
    case "remove":
      return state.filter((item) => item.productId !== action.productId);
    case "clear":
      return [];
  }
}
