import { createPageMetadata } from "@/config/storefront/metadata";
import { getStorefrontSite } from "@/config/storefront/site";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
import { ContactHero } from "./_components/contact-hero";

export const metadata = createPageMetadata("contact", getStorefrontSite());

export default function ContactPage() {
  return (
    <main id="main" data-page-path="/contact" tabIndex={-1} className="storefront-main">
      <StorefrontMotion>
        <ContactHero />
        <TasteTheGoodnessSection precedingSection="contact" />
      </StorefrontMotion>
    </main>
  );
}
