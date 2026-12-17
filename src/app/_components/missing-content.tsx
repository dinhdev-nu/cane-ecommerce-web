"use client";
import { isEnglishPath } from "@/lib/storefront-locale";
import { useEffect, useSyncExternalStore } from "react";
import { LocaleProvider } from "@/components/storefront/locale";
import { shellCopy } from "@/components/storefront/shell-copy";
import { StorefrontMotionProviders } from "@/providers/storefront/storefront-motion-providers";
import { SiteHeader } from "@/components/storefront/layout/site-header";
import { MenuOverlay } from "@/components/storefront/layout/menu-overlay";
import { OverlayBackdrop } from "@/components/storefront/layout/overlay-backdrop";
import { StorefrontNotFound } from "./storefront-not-found";

const subscribe = () => () => {};
// The global 404 is a single static document, irrespective of the requested URL.
export function MissingContent() {
  const english = useSyncExternalStore(
    subscribe,
    () => isEnglishPath(location.pathname),
    () => false,
  );
  const locale = english ? "en" : "vi";
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return (
    <LocaleProvider locale={locale}>
      <StorefrontMotionProviders>
        <a className="skip-link" href="#main" data-overlay-background>
          {shellCopy[locale].skipToContent}
        </a>
        <SiteHeader />
        <StorefrontNotFound key={locale} />
        <OverlayBackdrop />
        <MenuOverlay />
      </StorefrontMotionProviders>
    </LocaleProvider>
  );
}
