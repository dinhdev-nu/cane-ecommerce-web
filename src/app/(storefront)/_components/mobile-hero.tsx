import { storefrontAssets as a } from "@/config/storefront/assets";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { BannerEyes } from "@/components/storefront/motion/eyes/banner-eyes";
import styles from "./mobile-sections.module.css";
export function MobileHero() {
  return (
    <div className={styles.heroMobile}>
      <MobileStory className={styles.heroStory}>
        <h1 className={styles.heroWords} data-motion="pop">
          SWEET CANE
        </h1>
        <div className={styles.heroStickers}>
          <span data-motion="pop">
            PRESSED
            <br />
            FRESH
          </span>
          <span data-motion="pop">
            PURE
            <br />
            CANE
          </span>
        </div>
        <div className={styles.heroArt} data-motion="hero">
          <ResponsiveArtwork
            asset={a.images.hero}
            alt="Fresh cane juice, bottled juice and cane tea"
            eager
            media={storefrontMotionMedia.compact}
            className={styles.heroImage}
          />
          <BannerEyes mobile />
        </div>
        <div className={styles.heroBrand} aria-hidden="true" data-motion="chars">
          CANE
        </div>
        <div className={styles.category} data-motion="badge">
          <ResponsiveArtwork asset={a.decorations["category-brush"]} eager />
          <p>Drinks · Tea · Snacks · More</p>
        </div>
        <div className={styles.heroCopy}>
          <p data-motion="lines">
            Pressed fresh from sun-ripened cane, our signature juice brings a little sunshine to
            every sip.
          </p>
          <p data-motion="lines">
            Discover golden cane syrup, raw sugar and little sweet treats, all crafted from one
            extraordinary plant.
          </p>
        </div>
      </MobileStory>
    </div>
  );
}
