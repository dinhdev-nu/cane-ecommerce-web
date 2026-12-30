"use client";
import { useConfirmLocaleChange, useLocale } from "@/components/storefront/locale";
import { shellCopy } from "@/components/storefront/shell-copy";
import { localizedPath, storefrontPathname, type Locale } from "@/lib/storefront-locale";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { StorefrontDialog } from "../ui/storefront-dialog";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { storefrontMenuLinks } from "@/constants/storefront-navigation";
import styles from "./menu-overlay.module.css";

export function MenuOverlay() {
  const locale = useLocale();
  const currentPath = storefrontPathname(usePathname());
  const confirmLocaleChange = useConfirmLocaleChange();
  const copy = shellCopy[locale];
  const { activePanel, closePanel, panelExited } = useStorefrontUI();

  function switchLanguage(code: Locale) {
    if (!confirmLocaleChange()) return;
    const url = new URL(window.location.href);
    url.pathname = localizedPath(storefrontPathname(url.pathname), code);
    window.location.assign(url.href);
  }

  function languageOption(code: Locale) {
    const label = code.toUpperCase();
    return locale === code ? (
      <span lang={code} aria-current="true">
        {label}
      </span>
    ) : (
      <button
        type="button"
        lang={code}
        aria-label={shellCopy[code].menu.switchTo}
        onClick={() => switchLanguage(code)}
      >
        {label}
      </button>
    );
  }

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
        {copy.menu.title}
      </h2>
      <nav aria-label={copy.menu.navigation}>
        {storefrontMenuLinks.map((link) => (
          <Link
            key={link.id}
            aria-current={link.href === currentPath ? "page" : undefined}
            href={localizedPath(link.href, locale)}
            data-navigation-section={link.section}
            data-navigation-top={link.top || undefined}
            onClick={closePanel}
          >
            {copy.links[link.id]}
          </Link>
        ))}
      </nav>
      <p>
        <span>{copy.menu.tagline}</span>
        <span className={styles.languages} role="group" aria-label={copy.menu.language}>
          {languageOption("vi")}
          <span aria-hidden="true">/</span>
          {languageOption("en")}
        </span>
      </p>
    </StorefrontDialog>
  );
}
