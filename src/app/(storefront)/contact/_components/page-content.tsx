import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
import { ContactHero } from "./contact-hero";

import { localizedPath, type Locale } from "@/lib/storefront-locale";
export function ContactPage({ locale }: { locale: Locale }) {
  return (
    <main
      id="main"
      data-page-path={localizedPath("/contact", locale)}
      tabIndex={-1}
      className="storefront-main"
    >
      <StorefrontMotion>
        <ContactHero locale={locale} />
        <TasteTheGoodnessSection locale={locale} precedingSection="contact" />
      </StorefrontMotion>
    </main>
  );
}
