import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { AnimatedEyes } from "@/components/storefront/motion/eyes/animated-eyes";
import { FreshlyPressedHeading } from "./freshly-pressed-heading";
import { WaveSurface } from "@/components/storefront/motion/waves/wave-surface";
import styles from "./mobile-freshly-pressed.module.css";
export function MobileFreshlyPressed({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].fresh;
  return (
    <MobileStory tone="green" kicker={copy.kicker} className={styles.fresh}>
      <div className={styles.freshBackground} aria-hidden="true">
        <WaveSurface src="/svg/decorations/freshly-pressed-background.svg" />
      </div>
      <FreshlyPressedHeading locale={locale} />
      <ResponsiveArtwork asset={a.images["cane-left"]} className={styles.sideCane} />
      <ResponsiveArtwork
        asset={a.images["cane-right"]}
        className={`${styles.sideCane} ${styles.sideCaneRight}`}
      />
      <div className={styles.stage}>
        <div className={styles.mascot}>
          <Artboard height={640}>
            <Artwork asset={a.images["freshly-pressed-mascot"]} box={[280, 0, 960, 640]} />
            <Artwork
              asset={a.decorations["freshly-pressed-hand-left"]}
              box={[583, 274, 121.68, 140.76]}
              matrix={[0.9781, -0.2079, 0.2079, 0.9781]}
            />
            <Artwork
              asset={a.decorations["freshly-pressed-hand-right"]}
              box={[855, 254, 123.21, 140.37]}
              matrix={[0.9781, 0.2079, -0.2079, 0.9781]}
            />
            <AnimatedEyes box={[0, -492, 1520.8, 1235]} />
          </Artboard>
        </div>
        <div className={styles.benefits}>
          {copy.benefits.map((text) => (
            <div key={text}>
              <p>
                {text.split("\n").map((line) => (
                  <span key={line}>
                    {line}
                    <br />
                  </span>
                ))}
              </p>
              <ResponsiveArtwork asset={a.decorations["freshly-pressed-underline"]} />
            </div>
          ))}
        </div>
      </div>
    </MobileStory>
  );
}
