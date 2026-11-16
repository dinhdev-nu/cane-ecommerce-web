import { HomeContent } from "./_components/home-content";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { createPageMetadata } from "@/config/storefront/metadata";
import { getStorefrontSite } from "@/config/storefront/site";
import { SiteStructuredData } from "@/components/storefront/seo/site-structured-data";

export const metadata = createPageMetadata("home", getStorefrontSite());
export default function LandingPage() {
  return (
    <main id="main" data-page-path="/" tabIndex={-1} className="storefront-main">
      <SiteStructuredData />
      <StorefrontMotion>
        <HomeContent />
      </StorefrontMotion>
    </main>
  );
}
