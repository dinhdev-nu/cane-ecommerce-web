import { storefrontAssets as a } from "@/config/storefront/assets";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import styles from "./mobile-products-hero.module.css";
import { productsHeroContent } from "./products-hero-content";
export function MobileProductsHero() {
  return (
    <section className={styles.hero} aria-label={productsHeroContent.label}>
      <ResponsiveArtwork
        asset={a.images["menu-hero"]}
        media={storefrontMotionMedia.compact}
        className={styles.background}
        eager
        sizes="(min-width: 64.0625rem) 1px, 100vw"
      />
      <div className={styles.content}>
        <ResponsiveArtwork
          asset={a.images["products-hero-smile"]}
          media={storefrontMotionMedia.compact}
          className={styles.smile}
          sizes="(min-width: 64.0625rem) 1px, 25vw"
          eager
        />
        <h1 data-motion="pop">{productsHeroContent.headline}</h1>
      </div>
      <ResponsiveArtwork
        asset={a.decorations["products-top-wave"]}
        className={styles.wave}
        eager
      />
    </section>
  );
}
