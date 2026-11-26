import { createRootMetadata } from "@/config/storefront/metadata";
import { getStorefrontSite, storefrontBrand } from "@/config/storefront/site";
import { storefrontFontVariables } from "@/config/storefront/fonts";
import "@/styles/storefront/globals.css";
import { StorefrontProviders } from "@/providers/storefront/storefront-providers";
import { products } from "@/features/storefront/catalog/catalog";
import { SiteHeader } from "@/components/storefront/layout/site-header";
import { SiteFooter } from "@/components/storefront/layout/site-footer";
import { SiteOverlays } from "@/components/storefront/layout/site-overlays";
import { MotionPrepaint } from "@/components/storefront/motion/scene/motion-prepaint";

export const metadata = createRootMetadata(getStorefrontSite());

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={storefrontBrand.language}
      data-cane-area="storefront"
      data-scroll-behavior="smooth"
      className={`${storefrontFontVariables} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <MotionPrepaint />
      </head>
      <body>
        <StorefrontProviders
          products={products.map(({ id, name, unitLabel, image }) => ({
            id,
            name,
            unitLabel,
            image: { src: image.src, width: image.width, height: image.height },
          }))}
        >
          <a className="skip-link" href="#main" data-overlay-background>
            Skip to content
          </a>
          <SiteHeader />
          {children}
          <SiteFooter />
          <SiteOverlays />
        </StorefrontProviders>
      </body>
    </html>
  );
}
