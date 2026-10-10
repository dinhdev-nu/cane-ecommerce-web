"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { storefrontAssets } from "@/config/storefront/assets";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import styles from "./site-header.module.css";

export function SiteHeader() {
  const pathname = usePathname();
  const { activePanel, openPanel, closePanel } = useStorefrontUI();
  const menuOpen = activePanel === "menu";
  return (
    <header
      className={`${styles.header} ${pathname === "/products" ? styles.productsHeader : ""}`}
    >
      <Link href="/" aria-label="CANE home" className={styles.logo}>
        CANE
      </Link>
      <nav aria-label="Main navigation" className={styles.actions}>
        <Link
          className={`${styles.route} ${pathname === "/products" ? styles.home : ""}`}
          href={pathname === "/products" ? "/" : "/products"}
        >
          {pathname === "/products" ? "HOME" : "PRODUCTS"}
        </Link>
        <button
          type="button"
          className={styles.menu}
          aria-expanded={menuOpen}
          aria-controls="storefront-menu"
          onClick={() => (menuOpen ? closePanel() : openPanel("menu"))}
        >
          {menuOpen ? "CLOSE" : "MENU"}
          <Image
            src={
              menuOpen
                ? storefrontAssets.icons.close.src
                : storefrontAssets.icons.menu.src
            }
            width={19}
            height={19}
            alt=""
          />
        </button>
      </nav>
    </header>
  );
}
