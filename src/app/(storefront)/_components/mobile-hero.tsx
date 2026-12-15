import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { BannerEyes } from "@/components/storefront/motion/eyes/banner-eyes";
import styles from "./mobile-sections.module.css";
export function MobileHero({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].hero;
  return (
    <div className={styles.heroMobile}>
      <MobileStory className={styles.heroStory}>
        <h1 className={styles.heroWords} data-motion="pop">
          {copy.heading}
        </h1>
        <div className={styles.heroStickers}>
          <span data-motion="pop">
            {copy.pressed[0]}
            <br />
            {copy.pressed[1]}
          </span>
          <span data-motion="pop">
            {copy.pure[0]}
            <br />
            {copy.pure[1]}
          </span>
        </div>
        <div className={styles.heroArt} data-motion="hero">
          <ResponsiveArtwork
            asset={a.images.hero}
            alt={copy.alt}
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
          <p>{copy.category}</p>
        </div>
        <div className={styles.heroCopy}>
          <p data-motion="lines">{copy.left.join(" ")}</p>
          <p data-motion="lines">{copy.right.join(" ")}</p>
        </div>
      </MobileStory>
    </div>
  );
}
