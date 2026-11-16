"use client";

import type { ReactNode } from "react";
import { CartProvider, type CartProduct } from "@/features/storefront/cart/cart-provider";
import { StorefrontMotionProviders } from "./storefront-motion-providers";
import { StorefrontQueryProvider } from "./storefront-query-provider";
import { OrderAccessProvider } from "@/features/storefront/orders/order-access-provider";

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
        <OrderAccessProvider>
          <CartProvider products={products}>{children}</CartProvider>
        </OrderAccessProvider>
      </StorefrontQueryProvider>
    </StorefrontMotionProviders>
  );
}
