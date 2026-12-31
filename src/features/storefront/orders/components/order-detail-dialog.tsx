"use client";
import { useLocale } from "@/components/storefront/locale";
import { localizedPath } from "@/lib/storefront-locale";
import { usePathname } from "next/navigation";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { useStorefrontUI } from "../../ui-shell/storefront-ui-provider";
import { useOrderAccess } from "../order-access-provider";
import { OrderSession } from "./order-session";
import panel from "../../commerce/panel.module.css";
import styles from "./order-detail.module.css";

export function OrderDetailDialog() {
  const { activePanel, exitingPanels, closePanel, panelExited } = useStorefrontUI();
  const { session, clearOrder } = useOrderAccess();
  const pathname = usePathname();
  const locale = useLocale();
  const open = activePanel === "order";
  return (
    <StorefrontDialog
      id="storefront-order"
      labelId="order-dialog-title"
      open={open}
      onClose={closePanel}
      motion="checkout"
      className={`${panel.panel} ${styles.order} storefront-copyable`}
      showScrollHint
      onExited={() => {
        panelExited("order");
        clearOrder();
        // Keep the existing Home DOM/entrances; Next's native history integration
        // updates pathname and removes the private fragment without navigation.
        if (pathname === localizedPath("/orders/view", locale))
          window.history.replaceState(null, "", localizedPath("/", locale));
      }}
    >
      {open || exitingPanels.includes("order") || session ? (
        <OrderSession
          key={session?.id ?? "invalid"}
          session={session}
          active={open}
          onClose={closePanel}
        />
      ) : null}
    </StorefrontDialog>
  );
}
