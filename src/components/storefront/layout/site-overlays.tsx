import { MenuOverlay } from "./menu-overlay";
import { CartDrawer } from "@/features/storefront/cart/components/cart-drawer";
import { FloatingCartButton } from "@/features/storefront/cart/components/floating-cart-button";
import { CartFeedback } from "@/features/storefront/cart/components/cart-feedback";
import { CheckoutDialog } from "@/features/storefront/checkout/components/checkout-dialog";
import { OverlayBackdrop } from "./overlay-backdrop";
export function SiteOverlays() {
  return (
    <>
      <OverlayBackdrop />
      <FloatingCartButton />
      <CartFeedback />
      <MenuOverlay />
      <CartDrawer />
      <CheckoutDialog />
    </>
  );
}
