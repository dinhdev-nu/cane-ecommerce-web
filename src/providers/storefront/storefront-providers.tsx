"use client";

import type { ReactNode } from "react";
import {
  CartProvider,
  type CartProduct,
} from "@/features/storefront/cart/cart-provider";
import { StorefrontUIProvider } from "@/features/storefront/ui-shell/storefront-ui-provider";

export function StorefrontProviders({
  children,
  products,
}: {
  children: ReactNode;
  products: readonly CartProduct[];
}) {
  return (
    <StorefrontUIProvider>
      <CartProvider products={products}>{children}</CartProvider>
    </StorefrontUIProvider>
  );
}
