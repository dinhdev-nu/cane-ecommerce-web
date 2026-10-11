import { storefrontAssets as a } from "@/config/storefront/assets";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { BannerEyes } from "@/components/storefront/motion/eyes/banner-eyes";
import styles from "./mobile-sections.module.css";
export function MobileHero() {
  return (
    <div className={styles.heroMobile}>
      <MobileStory className={styles.heroStory}>
        <h1 className={styles.heroWords}>SWEET CANE</h1>
        <div className={styles.heroStickers}>
          <span>
            PRESSED
            <br />
            FRESH
          </span>
          <span>
            PURE
            <br />
            CANE
          </span>
        </div>
        <div className={styles.heroArt}>
          <ResponsiveArtwork
            asset={a.images.hero}
            alt="Fresh cane juice, bottled juice and cane tea"
            eager
            className={styles.heroImage}
          />
          <BannerEyes mobile />
        </div>
        <div className={styles.heroBrand} aria-hidden="true">
          CANE
        </div>
        <div className={styles.category}>
          <ResponsiveArtwork asset={a.decorations["category-brush"]} eager />
          <p>Drinks · Tea · Snacks · More</p>
        </div>
        <div className={styles.heroCopy}>
          <p>
            Pressed fresh from sun-ripened cane, our signature juice brings a
            little sunshine to every sip.
          </p>
          <p>
            Discover golden cane syrup, raw sugar and little sweet treats, all
            crafted from one extraordinary plant.
          </p>
        </div>
      </MobileStory>
    </div>
  );
}
