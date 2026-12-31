"use client";

import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import styles from "./overlay-backdrop.module.css";

export function OverlayBackdrop() {
  const { activePanel, exitingPanels, backdropRef } = useStorefrontUI();
  return (
    <div
      ref={backdropRef}
      className={styles.backdrop}
      data-open={activePanel !== null}
      data-present={activePanel !== null || exitingPanels.length > 0}
      aria-hidden
    />
  );
}
