import Link from "next/link";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { RollingLabel } from "../ui/rolling-label";
import styles from "./site-footer.module.css";

export function FooterHeading() {
  return (
    <div className={styles.heading}>
      <nav aria-label="Footer" className={styles.nav} data-footer-nav>
        <Link href={storefrontRoutes.home} data-roll-trigger data-navigation-top>
          <RollingLabel>HOME</RollingLabel>
        </Link>
        <Link href={storefrontRoutes.products} data-roll-trigger>
          <RollingLabel>PRODUCTS</RollingLabel>
        </Link>
        <Link href="/#pure" data-roll-trigger data-navigation-section="pure">
          <RollingLabel>STORY</RollingLabel>
        </Link>
        <Link href={storefrontRoutes.contact} data-roll-trigger>
          <RollingLabel>CONTACT</RollingLabel>
        </Link>
      </nav>
      <span className={styles.underline} data-footer-underline aria-hidden="true" />
      <p className={styles.copyright} data-motion="lines">
        © 2026 CANE. SWEETER TOMORROW.
      </p>
      <p className={styles.tagline} data-motion="lines">
        PURE CANE · FRESH PRESSED · EST. 2020
      </p>
    </div>
  );
}

export function FooterLocation() {
  return (
    <p lang="vi" className={styles.location} data-motion="lines">
      HẠ LANG · ĐAN ĐIỀN · HUẾ, VIỆT NAM
    </p>
  );
}
