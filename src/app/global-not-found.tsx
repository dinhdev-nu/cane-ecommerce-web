import { createNotFoundMetadata } from "@/config/storefront/metadata";
import { getStorefrontSite, storefrontBrand } from "@/config/storefront/site";
import { storefrontNotFoundFontVariables } from "@/config/storefront/fonts";
import { StorefrontMotionProviders } from "@/providers/storefront/storefront-motion-providers";
import { MotionPrepaint } from "@/components/storefront/motion/scene/motion-prepaint";
import { SiteHeader } from "@/components/storefront/layout/site-header";
import { MenuOverlay } from "@/components/storefront/layout/menu-overlay";
import { OverlayBackdrop } from "@/components/storefront/layout/overlay-backdrop";
import { StorefrontNotFound } from "./_components/storefront-not-found";
import "@/styles/storefront/globals.css";
import styles from "./_components/storefront-not-found.module.css";

export const metadata = createNotFoundMetadata(getStorefrontSite());

export default function GlobalNotFound() {
  return (
    <html
      lang={storefrontBrand.language}
      data-cane-area="storefront"
      data-scroll-behavior="smooth"
      className={storefrontNotFoundFontVariables}
      suppressHydrationWarning
    >
      <head>
        <MotionPrepaint />
      </head>
      <body className={styles.document}>
        <StorefrontMotionProviders>
          <a className="skip-link" href="#main" data-overlay-background>
            Skip to content
          </a>
          <SiteHeader />
          <StorefrontNotFound />
          <OverlayBackdrop />
          <MenuOverlay />
        </StorefrontMotionProviders>
      </body>
    </html>
  );
}
