"use client";

import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import styles from "./site-header.module.css";

export function MenuToggle() {
  const { activePanel, openPanel, closePanel } = useStorefrontUI();
  const open = activePanel === "menu";
  return (
    <button
      type="button"
      className={styles.menu}
      data-overlay-control
      aria-expanded={open}
      aria-controls="storefront-menu"
      onClick={() => (open ? closePanel() : openPanel("menu"))}
    >
      <span>{open ? "CLOSE" : "MENU"}</span>
      <span className={styles.menuIcon} data-open={open} aria-hidden>
        <span />
        <span />
        <span />
      </span>
    </button>
  );
}
