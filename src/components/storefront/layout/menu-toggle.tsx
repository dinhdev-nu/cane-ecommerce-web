"use client";
import { useLocale } from "@/components/storefront/locale";
import { shellCopy } from "@/components/storefront/shell-copy";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import styles from "./site-header.module.css";
import { RollingLabel } from "../ui/rolling-label";

export function MenuToggle() {
  const { activePanel, openPanel, closePanel } = useStorefrontUI();
  const copy = shellCopy[useLocale()].menu;
  const open = activePanel === "menu";
  return (
    <button
      type="button"
      className={styles.menu}
      data-overlay-control
      data-roll-trigger
      aria-expanded={open}
      aria-controls="storefront-menu"
      onClick={() => (open ? closePanel() : openPanel("menu"))}
    >
      {open ? <span>{copy.close}</span> : <RollingLabel>MENU</RollingLabel>}
      <span className={styles.menuIcon} data-open={open} aria-hidden>
        <span />
        <span />
        <span />
      </span>
    </button>
  );
}
