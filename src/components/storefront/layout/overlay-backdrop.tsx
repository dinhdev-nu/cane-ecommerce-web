"use client";

import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import styles from "./overlay-backdrop.module.css";

export function OverlayBackdrop() {
  const { activePanel, closePanel } = useStorefrontUI();
  return (
    <div
      className={styles.backdrop}
      data-open={activePanel !== null}
      aria-hidden
      onClick={closePanel}
    />
  );
}
