"use client";
import Link from "next/link";
import { StorefrontDialog } from "../ui/storefront-dialog";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { storefrontMenuLinks } from "@/constants/storefront-navigation";
import styles from "./menu-overlay.module.css";
export function MenuOverlay() {
  const { activePanel, closePanel, panelExited } = useStorefrontUI();
  return (
    <StorefrontDialog
      id="storefront-menu"
      labelId="menu-title"
      open={activePanel === "menu"}
      onClose={closePanel}
      motion="menu"
      onExited={() => panelExited("menu")}
      className={styles.panel}
      showScrollHint
    >
      <h2 id="menu-title" className="sr-only">
        CANE menu
      </h2>
      <nav aria-label="Expanded navigation">
        {storefrontMenuLinks.map((link) => (
          <Link
            key={link.title}
            href={link.href}
            data-navigation-section={link.section}
            data-navigation-top={link.top || undefined}
            onClick={closePanel}
          >
            {link.title}
          </Link>
        ))}
      </nav>
      <p>GOODNESS TRAVELS FURTHER</p>
    </StorefrontDialog>
  );
}
