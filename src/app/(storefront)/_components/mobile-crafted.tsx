import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-sections.module.css";
export function MobileCrafted() {
  return (
    <MobileStory className={styles.crafted}>
      <ResponsiveArtwork
        asset={a.images.press}
        alt="Fresh purple cane being pressed into juice"
        className={styles.pressImage}
      />
      <ResponsiveArtwork
        asset={a.decorations["crafted-top-wave"]}
        className={styles.craftedWave}
      />
      <ResponsiveArtwork
        asset={a.decorations["crafted-bottom-wave"]}
        className={`${styles.craftedWave} ${styles.craftedBottom}`}
      />
    </MobileStory>
  );
}
