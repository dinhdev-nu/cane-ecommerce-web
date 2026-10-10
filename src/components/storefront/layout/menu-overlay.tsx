"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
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
  const { activePanel, closePanel } = useStorefrontUI();
  const pathname = usePathname();
  useEffect(() => {
    closePanel();
  }, [pathname, closePanel]);
  return (
    <StorefrontDialog
      id="storefront-menu"
      labelId="menu-title"
      open={activePanel === "menu"}
      onClose={closePanel}
      className={styles.panel}
    >
      <h2 id="menu-title" className="sr-only">
        CANE menu
      </h2>
      <button
        type="button"
        className={styles.close}
        onClick={closePanel}
        aria-label="Close menu"
      >
        CLOSE ×
      </button>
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
