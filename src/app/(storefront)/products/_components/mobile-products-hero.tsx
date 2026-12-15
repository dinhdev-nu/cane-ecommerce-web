import { storefrontAssets as a } from "@/config/storefront/assets";
import type { Locale } from "@/lib/storefront-locale";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { productsCopy } from "./products-copy";
import styles from "./mobile-products-hero.module.css";

export function MobileProductsHero({ locale }: { locale: Locale }) {
  const copy = productsCopy[locale].hero;
  return (
    <section className={styles.hero} aria-label={copy.label}>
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
        <h1 data-motion="pop">{copy.headline}</h1>
      </div>
      <ResponsiveArtwork asset={a.decorations["products-top-wave"]} className={styles.wave} eager />
    </section>
  );
}
