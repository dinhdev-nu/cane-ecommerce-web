import { HomeContent } from "./home-content";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { SiteStructuredData } from "@/components/storefront/seo/site-structured-data";

import { localizedPath, type Locale } from "@/lib/storefront-locale";
export function LandingPage({ locale }: { locale: Locale }) {
  return (
    <main
      id="main"
      data-page-path={localizedPath("/", locale)}
      tabIndex={-1}
      className="storefront-main"
    >
      <SiteStructuredData locale={locale} />
      <StorefrontMotion>
        <HomeContent locale={locale} />
      </StorefrontMotion>
    </main>
  );
}
