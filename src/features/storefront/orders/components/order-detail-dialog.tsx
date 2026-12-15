"use client";
import { useLocale } from "@/components/storefront/locale";
import { localizedPath } from "@/lib/storefront-locale";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { storefrontAssets } from "@/config/storefront/assets";
import { useStorefrontUI } from "../../ui-shell/storefront-ui-provider";
import { useOrderAccess } from "../order-access-provider";
import { orderCopy } from "../order-copy";
import { OrderSession } from "./order-session";
import styles from "./order-detail.module.css";

export function OrderDetailDialog() {
  const { activePanel, exitingPanels, closePanel, panelExited } = useStorefrontUI();
  const { session, clearOrder } = useOrderAccess();
  const pathname = usePathname();
  const locale = useLocale();
  const copy = orderCopy[locale].dialog;
  const open = activePanel === "order";
  return (
    <StorefrontDialog
      id="storefront-order"
      labelId="order-dialog-title"
      open={open}
      onClose={closePanel}
      motion="checkout"
      className={`${styles.panel} storefront-copyable`}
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
      <p className={styles.kicker}>CANE</p>
      <h2 id="order-dialog-title">{copy.title}</h2>
      <button type="button" className={styles.close} onClick={closePanel} aria-label={copy.close}>
        <Image src={storefrontAssets.icons.close.src} alt="" width={30} height={30} />
      </button>
      {open || exitingPanels.includes("order") || session ? (
        <OrderSession key={session?.id ?? "invalid"} session={session} active={open} />
      ) : null}
    </StorefrontDialog>
  );
}
