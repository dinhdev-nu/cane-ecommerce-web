import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-sections.module.css";
const ingredients = [
  { image: a.images["purple-cane"], alt: "Purple cane" },
  { image: a.images["take-away-da-nang-product"], alt: "Cane juice" },
  { image: a.images.kumquat, alt: "Fresh kumquat" },
  { image: a.images["our-classics-product-02"], alt: "Whole cane sugar" },
];
export function MobilePureGoodness() {
  return (
    <MobileStory kicker="PURE GOODNESS" id="story-mobile" className={styles.pure}>
      <div className={styles.pureArt}>
        <h2 className={styles.pureTitle} data-motion="pop">
          EVERY STEM
          <br />
          FULL OF
          <br />
          NATURAL
          <br />
          GOODNESS
        </h2>
        {ingredients.map((item) => (
          <ResponsiveArtwork
            key={item.alt}
            asset={item.image}
            motion="parallax"
            alt={item.alt}
            className={styles.pureImage}
            sizes="(min-width: 64.0625rem) 1px, 36vw"
          />
        ))}
      </div>
    </MobileStory>
  );
}
