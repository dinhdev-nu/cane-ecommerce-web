"use client";
import { storefrontPathname } from "@/lib/storefront-locale";
import { usePathname } from "next/navigation";
import { MenuOverlay } from "./menu-overlay";
import { CartDrawer } from "@/features/storefront/cart/components/cart-drawer";
import { FloatingCartButton } from "@/features/storefront/cart/components/floating-cart-button";
import { CartFeedback } from "@/features/storefront/cart/components/cart-feedback";
import { CheckoutDialog } from "@/features/storefront/checkout/components/checkout-dialog";
import { OverlayBackdrop } from "./overlay-backdrop";
import { OrderDetailDialog } from "@/features/storefront/orders/components/order-detail-dialog";
import { useOrderAccess } from "@/features/storefront/orders/order-access-provider";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
export function SiteOverlays() {
  const pathname = usePathname();
  const { openOrder } = useOrderAccess();
  const { openPanel } = useStorefrontUI();
  return (
    <>
      <OverlayBackdrop />
      {storefrontPathname(pathname) === "/orders/view" ? null : <FloatingCartButton />}
      <CartFeedback />
      <MenuOverlay />
      <CartDrawer />
      <CheckoutDialog
        onViewOrder={(href) => {
          if (!openOrder(href)) return false;
          openPanel("order");
          return true;
        }}
      />
      <OrderDetailDialog />
    </>
  );
}
