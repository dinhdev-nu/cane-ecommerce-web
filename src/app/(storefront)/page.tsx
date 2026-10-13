import { HeroSection } from "./_components/hero-section";
import { OurClassicsSection } from "./_components/our-classics-section";
import { FreshlyPressedSection } from "./_components/freshly-pressed-section";
import { CraftedFromCaneSection } from "./_components/crafted-from-cane-section";
import { PureGoodnessSection } from "./_components/pure-goodness-section";
import { TakeAwaySection } from "./_components/take-away-section";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
export default function LandingPage() {
  return (
    <main id="main" data-page-path="/" tabIndex={-1} className="storefront-main">
      <StorefrontMotion>
      <HeroSection />
      <OurClassicsSection />
      <FreshlyPressedSection />
      <CraftedFromCaneSection />
      <PureGoodnessSection />
      <TakeAwaySection />
      <TasteTheGoodnessSection />
      </StorefrontMotion>
    </main>
  );
}
