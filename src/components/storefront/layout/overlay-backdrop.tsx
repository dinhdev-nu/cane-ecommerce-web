"use client";

import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import styles from "./overlay-backdrop.module.css";

export function OverlayBackdrop() {
  const { activePanel, exitingPanels, closePanel } = useStorefrontUI();
  return (
    <div
      className={styles.backdrop}
      data-open={activePanel !== null}
      data-present={activePanel !== null || exitingPanels.length > 0}
      aria-hidden
      onClick={(event) => {
        // Checkout can shrink under a repeated click as it changes steps.
        if (activePanel !== "checkout" || event.detail < 2) closePanel();
      }}
    />
  );
}
