import { storefrontFontVariables } from "@/config/storefront/fonts";
import "@/styles/storefront/globals.css";
import { StorefrontProviders } from "@/providers/storefront/storefront-providers";
import { localizedProducts } from "@/features/storefront/catalog/catalog";
import { SiteHeader } from "@/components/storefront/layout/site-header";
import { SiteFooter } from "@/components/storefront/layout/site-footer";
import { SiteOverlays } from "@/components/storefront/layout/site-overlays";
import { MotionPrepaint } from "@/components/storefront/motion/scene/motion-prepaint";

import { LocaleProvider } from "@/components/storefront/locale";
import { shellCopy } from "@/components/storefront/shell-copy";
import type { Locale } from "@/lib/storefront-locale";

export function StorefrontDocument({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: Locale;
}) {
  return (
    <html
      lang={locale}
      data-cane-area="storefront"
      data-scroll-behavior="smooth"
      className={`${storefrontFontVariables} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <MotionPrepaint />
      </head>
      <body>
        <LocaleProvider locale={locale}>
          <StorefrontProviders
            products={localizedProducts(locale).map(({ id, name, unitLabel, image }) => ({
              id,
              name,
              unitLabel,
              image: { src: image.src, width: image.width, height: image.height },
            }))}
          >
            <a className="skip-link" href="#main" data-overlay-background>
              {shellCopy[locale].skipToContent}
            </a>
            <SiteHeader />
            {children}
            <SiteFooter locale={locale} />
            <SiteOverlays />
          </StorefrontProviders>
        </LocaleProvider>
      </body>
    </html>
  );
}
