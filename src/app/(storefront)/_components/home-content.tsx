import type { Locale } from "@/lib/storefront-locale";
import { HeroSection } from "./hero-section";
import { OurClassicsSection } from "./our-classics-section";
import { FreshlyPressedSection } from "./freshly-pressed-section";
import { CraftedFromCaneSection } from "./crafted-from-cane-section";
import { PureGoodnessSection } from "./pure-goodness-section";
import { TakeAwaySection } from "./take-away-section";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";

/** Public Home content, also used behind a directly opened private order link. */
export function HomeContent({ locale }: { locale: Locale }) {
  return (
    <>
      <HeroSection locale={locale} />
      <OurClassicsSection locale={locale} />
      <FreshlyPressedSection locale={locale} />
      <CraftedFromCaneSection locale={locale} />
      <PureGoodnessSection locale={locale} />
      <TakeAwaySection locale={locale} />
      <TasteTheGoodnessSection locale={locale} />
    </>
  );
}
