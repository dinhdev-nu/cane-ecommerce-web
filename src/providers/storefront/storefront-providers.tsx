"use client";

import type { ReactNode } from "react";
import {
  CartProvider,
  type CartProduct,
} from "@/features/storefront/cart/cart-provider";
import { StorefrontMotionProviders } from "./storefront-motion-providers";

export function StorefrontProviders({
  children,
  products,
}: {
  children: ReactNode;
  products: readonly CartProduct[];
}) {
  return (
    <StorefrontMotionProviders>
      <CartProvider products={products}>
        {children}
      </CartProvider>
    </StorefrontMotionProviders>
  );
}
