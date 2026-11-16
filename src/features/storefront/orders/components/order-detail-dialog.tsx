"use client";
import Image from "next/image";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { storefrontAssets } from "@/config/storefront/assets";
import { useStorefrontUI } from "../../ui-shell/storefront-ui-provider";
import { useOrderAccess } from "../order-access-provider";
import { OrderSession } from "./order-session";
import styles from "./order-detail.module.css";

export function OrderDetailDialog() {
  const { activePanel, closePanel, panelExited } = useStorefrontUI();
  const { session, clearOrder } = useOrderAccess();
  const open = activePanel === "order";
  return (
    <StorefrontDialog
      id="storefront-order"
      labelId="order-dialog-title"
      open={open}
      onClose={closePanel}
      motion="checkout"
      className={styles.panel}
      showScrollHint
      onExited={() => {
        panelExited("order");
        clearOrder();
      }}
    >
      <p className={styles.kicker}>CANE</p>
      <h2 id="order-dialog-title">YOUR ORDER</h2>
      <button type="button" className={styles.close} onClick={closePanel} aria-label="Close order">
        <Image src={storefrontAssets.icons.close.src} alt="" width={30} height={30} />
      </button>
      {session ? <OrderSession key={session.id} session={session} active={open} /> : null}
    </StorefrontDialog>
  );
}
