import type { CartAction, CartState } from "./types";
import type { ProductId } from "../catalog/types";
import { createStore } from "zustand/vanilla";
import { createJSONStorage, persist } from "zustand/middleware";

type CartStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type CartFeedbackState = {
  productId: ProductId;
  sequence: number;
} | null;
export type CartStoreState = {
  lines: CartState;
  feedback: CartFeedbackState;
  actions: {
    refresh: () => CartState;
    addItem: (id: ProductId) => void;
    setQuantity: (id: ProductId, quantity: number) => void;
    removeItem: (id: ProductId) => void;
    clearCart: () => void;
    consumePurchased: (lines: CartState) => void;
    dismissFeedback: (sequence: number) => void;
  };
};

/** Storage is optional: private browsing/quota errors must not disable the cart. */
function safeStorage(storage?: CartStorage): CartStorage {
  let snapshot: string | null = null;
  let unsaved = false;
  return {
    getItem: (key) => {
      try {
        if (!unsaved) snapshot = (storage ?? localStorage).getItem(key);
      } catch {
        // A failed read is not a request to clear the cart.
      }
      return snapshot;
    },
    setItem: (key, value) => {
      // Feedback-only updates must not write an old cart over another tab's edits.
      if (snapshot === value) return;
      snapshot = value;
      try {
        (storage ?? localStorage).setItem(key, value);
        unsaved = false;
      } catch {
        unsaved = true;
      }
    },
    removeItem: (key) => {
      snapshot = null;
      try {
        (storage ?? localStorage).removeItem(key);
        unsaved = false;
      } catch {
        unsaved = true;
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
export function createCartStore(productIds: readonly ProductId[], storage?: CartStorage) {
  const knownIds = new Set(productIds);
  let sequence = 0;
  // localStorage is synchronous. A storage event from another tab may still be queued.
  function refresh(): CartState {
    void store.persist.rehydrate();
    return store.getState().lines;
  }
  function currentLines(): CartState {
    return store.persist.hasHydrated() ? refresh() : store.getState().lines;
  }
  const store = createStore<CartStoreState>()(
    persist(
      (set) => ({
        lines: createCartState(),
        feedback: null,
        actions: {
          refresh,
          addItem: (productId) => {
            if (!knownIds.has(productId)) return;
            set({
              lines: cartReducer(currentLines(), { type: "add", productId }),
              feedback: { productId, sequence: ++sequence },
            });
          },
          setQuantity: (productId, quantity) =>
            set({
              lines: cartReducer(currentLines(), { type: "set-quantity", productId, quantity }),
            }),
          removeItem: (productId) =>
            set({ lines: cartReducer(currentLines(), { type: "remove", productId }) }),
          clearCart: () => set({ lines: [], feedback: null }),
          consumePurchased: (purchased) =>
            set({
              lines: currentLines().flatMap((line) => {
                const quantity =
                  line.quantity -
                  (purchased.find((item) => item.productId === line.productId)?.quantity ?? 0);
                return quantity > 0 ? [{ ...line, quantity }] : [];
              }),
              feedback: null,
            }),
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
        merge: (saved, current) => {
          const lines = restoreLines(saved, knownIds);
          if (
            lines.length === current.lines.length &&
            lines.every(
              (line, i) =>
                line.productId === current.lines[i].productId &&
                line.quantity === current.lines[i].quantity,
            )
          )
            return current;
          return { ...current, lines, feedback: null };
        },
      },
    ),
  );
  return store;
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
