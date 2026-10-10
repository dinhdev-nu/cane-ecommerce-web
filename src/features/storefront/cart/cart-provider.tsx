"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useStore } from "zustand";
import type { Product, ProductId } from "../catalog/types";
import { createCartStore, type CartStore, type CartStoreState } from "./store";
import { getCartQuantity } from "./utils";

export type CartProduct = Pick<Product, "id" | "name" | "priceCents" | "image">;
const StoreContext = createContext<CartStore | null>(null);
const CatalogContext = createContext<ReadonlyMap<
  ProductId,
  CartProduct
> | null>(null);

export function CartProvider({
  children,
  products,
}: {
  children: ReactNode;
  products: readonly CartProduct[];
}) {
  const [store] = useState(() => createCartStore(products.map(({ id }) => id)));
  const catalog = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );
  useEffect(() => {
    void store.persist.rehydrate();
  }, [store]);
  return (
    <StoreContext value={store}>
      <CatalogContext value={catalog}>{children}</CatalogContext>
    </StoreContext>
  );
}

export function useCartStore<T>(selector: (state: CartStoreState) => T): T {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useCartStore must be used inside CartProvider");
  return useStore(store, selector);
}

export function useCartCatalog() {
  const catalog = useContext(CatalogContext);
  if (!catalog)
    throw new Error("useCartCatalog must be used inside CartProvider");
  return catalog;
}

export const useCartQuantity = () =>
  useCartStore((state) => getCartQuantity(state.lines));
export const useCartActions = () => useCartStore((state) => state.actions);
