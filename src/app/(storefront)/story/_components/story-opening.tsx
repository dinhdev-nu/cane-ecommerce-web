import type { Locale } from "@/lib/storefront-locale";
import Image from "next/image";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { ShopLink } from "@/components/storefront/ui/shop-link";
import { StickerSurface } from "@/components/storefront/motion/stickers/sticker-surface";
import { storefrontAssets as assets } from "@/config/storefront/assets";
import { storyCopy } from "./story-copy";
import styles from "./our-story.module.css";

export function StoryOpening({ locale }: { locale: Locale }) {
  const copy = storyCopy[locale];
  return (
    <>
      <section aria-labelledby="story-title" className={styles.hero}>
        <Image
          src={assets.images["our-story-hero"].src}
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className={styles.heroPhoto}
        />
        <div className={styles.heroCopy}>
          <p className={styles.kicker} data-motion="pop">
            <span>{copy.hero.kicker[0]}</span> <span>{copy.hero.kicker[1]}</span>
          </p>
          <h1 id="story-title" className={`${styles.heading} ${styles.outlined}`} data-motion="pop">
            {copy.hero.heading[0]}
            <br /> {copy.hero.heading[1]}
          </h1>
          <p className={styles.copy} data-motion="lines">
            {copy.hero.body}
          </p>
        </div>
      </section>

      <section aria-labelledby="story-joy" className={styles.joy} data-header-tone="light">
        <ResponsiveArtwork
          asset={assets.decorations["freshly-pressed-background"]}
          className={styles.heroWave}
        />
        <h2 id="story-joy" className={`${styles.heading} ${styles.joyHeading}`} data-motion="pop">
          {copy.joy.heading[0]}
          <br /> {copy.joy.heading[1]}
        </h2>
        <div className={styles.joyMedia}>
          <ResponsiveArtwork
            asset={assets.images["our-story-harvest"]}
            alt={copy.joy.alt}
            sizes="(min-width: 64.0625rem) min(30vw, 39rem), 92vw"
            className={styles.harvest}
          />
          <div className={styles.juiceMascot} data-story-mascot="juice" data-motion="badge">
            <StickerSurface scrollReveal={false}>
              <ResponsiveArtwork
                asset={assets.images["contact-juice"]}
                sizes="(min-width: 64.0625rem) 25vw, 35vw"
              />
            </StickerSurface>
          </div>
          <div className={styles.mascot} data-story-mascot="cane" data-motion="badge">
            <StickerSurface scrollReveal={false}>
              <ResponsiveArtwork
                asset={assets.images["contact-sugarcane"]}
                sizes="(min-width: 64.0625rem) 22vw, 45vw"
              />
            </StickerSurface>
          </div>
        </div>
        <div className={styles.joyCopy}>
          <p className={styles.copy} data-motion="lines">
            {copy.joy.body}
          </p>
          <ShopLink tone="cream" />
        </div>
      </section>
    </>
  );
}
