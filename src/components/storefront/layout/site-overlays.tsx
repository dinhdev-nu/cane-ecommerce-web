import { MenuOverlay } from "./menu-overlay";
import { CartDrawer } from "@/features/storefront/cart/components/cart-drawer";
import { FloatingCartButton } from "@/features/storefront/cart/components/floating-cart-button";
import { CartFeedback } from "@/features/storefront/cart/components/cart-feedback";
export function SiteOverlays() {
  return (
    <>
      <FloatingCartButton />
      <CartFeedback />
      <MenuOverlay />
      <CartDrawer />
    </>
  );
}
