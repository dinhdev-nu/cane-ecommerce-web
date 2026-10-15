import type { Metadata } from "next";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
import { ContactHero } from "./_components/contact-hero";

export const metadata: Metadata = {
  title: "Contact — CANE",
  description: "Got a sweet idea? Say hello to CANE. Let’s make something good together.",
};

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
