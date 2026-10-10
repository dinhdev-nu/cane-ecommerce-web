"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Product, ProductId } from "../catalog/types";
import { cartReducer, createCartState } from "./store";
import type { CartState } from "./types";
import { getCartQuantity, getCartSummary } from "./utils";

export type CartProduct = Pick<Product, "id" | "name" | "priceCents" | "image">;
type CartFeedback = { productId: ProductId; sequence: number } | null;

type CartContextValue = {
  lines: CartState;
  quantity: number;
  subtotalCents: number;
  unpricedQuantity: number;
  productsById: ReadonlyMap<ProductId, CartProduct>;
  feedback: CartFeedback;
};

type CartActions = {
  addItem: (id: ProductId) => void;
  setQuantity: (id: ProductId, quantity: number) => void;
  removeItem: (id: ProductId) => void;
  clearCart: () => void;
  dismissFeedback: (sequence: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const CartActionsContext = createContext<CartActions | null>(null);

export function CartProvider({
  children,
  products,
}: {
  children: ReactNode;
  products: readonly CartProduct[];
}) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, createCartState);
  const [feedback, setFeedback] = useState<CartFeedback>(null);
  const feedbackSequence = useRef(0);
  const productsById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const addItem = useCallback(
    (productId: ProductId) => {
      if (!productsById.has(productId)) return;
      dispatch({ type: "add", productId });
      setFeedback({ productId, sequence: ++feedbackSequence.current });
    },
    [productsById],
  );
  const setQuantity = useCallback((productId: ProductId, quantity: number) => {
    dispatch({ type: "set-quantity", productId, quantity });
  }, []);
  const removeItem = useCallback((productId: ProductId) => {
    dispatch({ type: "remove", productId });
  }, []);
  const clearCart = useCallback(() => dispatch({ type: "clear" }), []);
  const dismissFeedback = useCallback((sequence: number) => {
    setFeedback((current) => (current?.sequence === sequence ? null : current));
  }, []);

  const actions = useMemo(
    () => ({ addItem, setQuantity, removeItem, clearCart, dismissFeedback }),
    [addItem, setQuantity, removeItem, clearCart, dismissFeedback],
  );
  const value = useMemo(
    () => ({
      lines,
      productsById,
      feedback,
      quantity: getCartQuantity(lines),
      ...getCartSummary(lines, productsById),
    }),
    [lines, productsById, feedback],
  );

  return (
    <CartActionsContext value={actions}>
      <CartContext value={value}>{children}</CartContext>
    </CartActionsContext>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}

/** Add buttons only subscribe to actions, so quantity changes do not rerender them. */
export function useCartActions() {
  const context = useContext(CartActionsContext);
  if (!context) throw new Error("useCartActions must be used inside CartProvider");
  return context;
}
