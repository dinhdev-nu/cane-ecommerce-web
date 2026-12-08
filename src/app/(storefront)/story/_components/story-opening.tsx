import Image from "next/image";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { ShopLink } from "@/components/storefront/ui/shop-link";
import { StickerSurface } from "@/components/storefront/motion/stickers/sticker-surface";
import { storefrontAssets as assets } from "@/config/storefront/assets";
import styles from "./our-story.module.css";

export function StoryOpening() {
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
            <span>Our</span> <span>Story</span>
          </p>
          <h1 id="story-title" className={`${styles.heading} ${styles.outlined}`} data-motion="pop">
            Rooted in
            <br /> Goodness
          </h1>
          <p className={styles.copy} data-motion="lines">
            One familiar plant. More ways to enjoy it. That’s where the CANE story begins.
          </p>
        </div>
      </section>

      <section aria-labelledby="story-joy" className={styles.joy} data-header-tone="light">
        <ResponsiveArtwork
          asset={assets.decorations["freshly-pressed-background"]}
          className={styles.heroWave}
        />
        <h2 id="story-joy" className={`${styles.heading} ${styles.joyHeading}`} data-motion="pop">
          From Cane
          <br /> to Joy
        </h2>
        <div className={styles.joyMedia}>
          <ResponsiveArtwork
            asset={assets.images["our-story-harvest"]}
            alt="A farmer gathering sugarcane beside CANE juice and sweet treats"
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
            A fresh sip. A spoonful of syrup. A little sweet treat. From one familiar plant, CANE
            finds more ways to brighten everyday moments.
          </p>
          <ShopLink tone="cream" />
        </div>
      </section>
    </>
  );
}
