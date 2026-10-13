"use client";

import type { ReactNode } from "react";
import {
  CartProvider,
  type CartProduct,
} from "@/features/storefront/cart/cart-provider";
import { StorefrontUIProvider } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { SmoothScroll } from "@/components/storefront/motion/scroll/smooth-scroll";
import { PageTransition } from "@/components/storefront/motion/transition/page-transition";
import { IngredientCursor } from "@/components/storefront/motion/cursor/ingredient-cursor";
import { InitialIntro } from "@/components/storefront/motion/intro/initial-intro";

export function StorefrontProviders({
  children,
  products,
}: {
  children: ReactNode;
  products: readonly CartProduct[];
}) {
  return (
    <StorefrontUIProvider>
      <CartProvider products={products}>
        <SmoothScroll />
        <InitialIntro />
        <PageTransition />
        <IngredientCursor />
        {children}
      </CartProvider>
    </StorefrontUIProvider>
  );
}
