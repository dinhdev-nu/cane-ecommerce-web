import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { StoryChapters } from "./story-chapters";
import { StoryOpening } from "./story-opening";

import { localizedPath, type Locale } from "@/lib/storefront-locale";
export function OurStoryPage({ locale }: { locale: Locale }) {
  return (
    <main
      id="main"
      data-page-path={localizedPath(storefrontRoutes.ourStory, locale)}
      tabIndex={-1}
      className="storefront-main"
    >
      <StorefrontMotion>
        <StoryOpening locale={locale} />
        <StoryChapters locale={locale} />
        <TasteTheGoodnessSection locale={locale} precedingSection="our-story" />
      </StorefrontMotion>
    </main>
  );
}
