"use client";
import Link from "next/link";
import { StorefrontDialog } from "../ui/storefront-dialog";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import styles from "./menu-overlay.module.css";
const links = [
  { title: "HOME", href: "/" },
  { title: "PRODUCTS", href: "/products" },
  { title: "OUR STORY", href: "/#pure" },
  { title: "TAKE AWAY", href: "/#takeAway" },
  { title: "CONTACT", href: "/#contact" },
];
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
        {links.map((link) => (
          <Link key={link.title} href={link.href} onClick={closePanel}>
            {link.title}
          </Link>
        ))}
      </nav>
      <p>GOODNESS TRAVELS FURTHER</p>
    </StorefrontDialog>
  );
}
