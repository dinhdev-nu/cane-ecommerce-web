import { HeroSection } from "./hero-section";
import { OurClassicsSection } from "./our-classics-section";
import { FreshlyPressedSection } from "./freshly-pressed-section";
import { CraftedFromCaneSection } from "./crafted-from-cane-section";
import { PureGoodnessSection } from "./pure-goodness-section";
import { TakeAwaySection } from "./take-away-section";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";

/** Public Home content, also used behind a directly opened private order link. */
export function HomeContent() {
  return (
    <>
      <HeroSection />
      <OurClassicsSection />
      <FreshlyPressedSection />
      <CraftedFromCaneSection />
      <PureGoodnessSection />
      <TakeAwaySection />
      <TasteTheGoodnessSection />
    </>
  );
}
