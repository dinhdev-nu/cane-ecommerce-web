"use client";

import type { ReactNode } from "react";
import { CartProvider, type CartProduct } from "@/features/storefront/cart/cart-provider";
import { StorefrontMotionProviders } from "./storefront-motion-providers";
import { StorefrontQueryProvider } from "./storefront-query-provider";

export function StorefrontProviders({
  children,
  products,
}: {
  children: ReactNode;
  products: readonly CartProduct[];
}) {
  return (
    <StorefrontMotionProviders>
      <StorefrontQueryProvider>
        <CartProvider products={products}>{children}</CartProvider>
      </StorefrontQueryProvider>
    </StorefrontMotionProviders>
  );
}
