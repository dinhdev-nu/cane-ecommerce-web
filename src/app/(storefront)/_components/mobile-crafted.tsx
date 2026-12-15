import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-sections.module.css";
export function MobileCrafted({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].crafted;
  return (
    <MobileStory className={styles.crafted}>
      <ResponsiveArtwork asset={a.images.press} alt={copy.alt} className={styles.pressImage} />
      <ResponsiveArtwork asset={a.decorations["crafted-top-wave"]} className={styles.craftedWave} />
      <ResponsiveArtwork
        asset={a.decorations["crafted-bottom-wave"]}
        className={`${styles.craftedWave} ${styles.craftedBottom}`}
      />
    </MobileStory>
  );
}
