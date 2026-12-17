import { localizedPath, type Locale } from "@/lib/storefront-locale";
import Link from "next/link";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { shellCopy } from "@/components/storefront/shell-copy";
import { RollingLabel } from "../ui/rolling-label";
import styles from "./site-footer.module.css";

export function FooterHeading({ locale }: { locale: Locale }) {
  const copy = shellCopy[locale];
  return (
    <div className={styles.heading}>
      <nav aria-label={copy.footer.navigation} className={styles.nav} data-footer-nav>
        <Link
          href={localizedPath(storefrontRoutes.home, locale)}
          data-roll-trigger
          data-navigation-top
        >
          <RollingLabel>{copy.links.home}</RollingLabel>
        </Link>
        <Link href={localizedPath(storefrontRoutes.products, locale)} data-roll-trigger>
          <RollingLabel>{copy.links.products}</RollingLabel>
        </Link>
        <Link href={localizedPath(storefrontRoutes.ourStory, locale)} data-roll-trigger>
          <RollingLabel>{copy.footer.story}</RollingLabel>
        </Link>
        <Link href={localizedPath(storefrontRoutes.contact, locale)} data-roll-trigger>
          <RollingLabel>{copy.links.contact}</RollingLabel>
        </Link>
      </nav>
      <span className={styles.underline} data-footer-underline aria-hidden="true" />
      <p className={styles.copyright} data-motion="lines">
        © 2026 CANE. {copy.footer.copyright}
      </p>
      <p className={styles.tagline} data-motion="lines">
        {copy.footer.tagline}
      </p>
    </div>
  );
}

export function FooterLocation({ locale }: { locale: Locale }) {
  return (
    <p
      lang={locale}
      className={styles.location}
      data-motion="lines"
      data-motion-start="bottom bottom"
    >
      {shellCopy[locale].footer.location}
    </p>
  );
}
