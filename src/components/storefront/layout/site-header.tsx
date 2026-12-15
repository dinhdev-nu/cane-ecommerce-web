"use client";
import { useLocale } from "@/components/storefront/locale";
import { shellCopy } from "@/components/storefront/shell-copy";
import { localizedPath } from "@/lib/storefront-locale";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useHeaderReveal } from "./use-header-reveal";
import { MenuToggle } from "./menu-toggle";
import { RollingLabel } from "../ui/rolling-label";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import styles from "./site-header.module.css";

export function SiteHeader() {
  const locale = useLocale();
  const copy = shellCopy[locale];
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  useHeaderReveal(ref, pathname);
  return (
    <header ref={ref} className={styles.header}>
      <Link
        href={localizedPath(storefrontRoutes.home, locale)}
        aria-label={copy.header.home}
        className={styles.logo}
        data-overlay-background
        data-navigation-top
      >
        CANE
      </Link>
      <nav aria-label={copy.header.navigation} className={styles.actions}>
        <Link
          className={styles.route}
          data-overlay-background
          data-roll-trigger
          href={localizedPath(storefrontRoutes.products, locale)}
        >
          <RollingLabel>{copy.links.products}</RollingLabel>
        </Link>
        <MenuToggle />
      </nav>
    </header>
  );
}
