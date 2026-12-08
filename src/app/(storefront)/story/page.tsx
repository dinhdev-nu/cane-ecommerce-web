import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
import { createPageMetadata } from "@/config/storefront/metadata";
import { getStorefrontSite } from "@/config/storefront/site";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { StoryChapters } from "./_components/story-chapters";
import { StoryOpening } from "./_components/story-opening";

export const metadata = createPageMetadata("ourStory", getStorefrontSite());

export default function OurStoryPage() {
  return (
    <main
      id="main"
      data-page-path={storefrontRoutes.ourStory}
      tabIndex={-1}
      className="storefront-main"
    >
      <StorefrontMotion>
        <StoryOpening />
        <StoryChapters />
        <TasteTheGoodnessSection precedingSection="our-story" />
      </StorefrontMotion>
    </main>
  );
}
