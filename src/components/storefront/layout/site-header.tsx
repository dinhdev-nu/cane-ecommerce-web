"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useHeaderReveal } from "./use-header-reveal";
import { MenuToggle } from "./menu-toggle";
import { RollingLabel } from "../ui/rolling-label";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import styles from "./site-header.module.css";

export function SiteHeader() {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  useHeaderReveal(ref, pathname);
  return (
    <header ref={ref} className={styles.header}>
      <Link
        href={storefrontRoutes.home}
        aria-label="CANE home"
        className={styles.logo}
        data-overlay-background
        data-navigation-top
      >
        CANE
      </Link>
      <nav aria-label="Main navigation" className={styles.actions}>
        <Link
          className={styles.route}
          data-overlay-background
          data-roll-trigger
          href={storefrontRoutes.products}
        >
          <RollingLabel>PRODUCTS</RollingLabel>
        </Link>
        <MenuToggle />
      </nav>
    </header>
  );
}
