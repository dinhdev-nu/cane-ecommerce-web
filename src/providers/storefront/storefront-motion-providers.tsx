"use client";

import type { ReactNode } from "react";
import { StorefrontUIProvider } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { SmoothScroll } from "@/components/storefront/motion/scroll/smooth-scroll";
import { PageTransition } from "@/components/storefront/motion/transition/page-transition";
import { IngredientCursor } from "@/components/storefront/motion/cursor/ingredient-cursor";
import { InitialIntro } from "@/components/storefront/motion/intro/initial-intro";

/** The document experience is shared by normal routes and the global 404. */
export function StorefrontMotionProviders({ children }: { children: ReactNode }) {
  return (
    <StorefrontUIProvider>
      <SmoothScroll />
      <InitialIntro />
      <PageTransition />
      <IngredientCursor />
      {children}
    </StorefrontUIProvider>
  );
}
