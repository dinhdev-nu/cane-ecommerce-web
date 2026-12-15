import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { PureGoodnessMotion } from "./pure-goodness-motion";
import styles from "./pure-goodness-section.module.css";

const ingredients = [
  { asset: a.images["take-away-da-nang-product"], className: styles.syrup, factor: 0.07 },
  { asset: a.images.kumquat, className: styles.kumquat, factor: 0.05 },
  { asset: a.images["our-classics-product-02"], className: styles.sugar, factor: 0.09 },
  { asset: a.images["purple-cane"], className: styles.cane, factor: 0.06 },
];

export function PureGoodnessSection({ locale }: { locale: Locale }) {
  const { label, kicker, lines } = homeCopy[locale].pure;
  return (
    <PureGoodnessMotion label={label} className={styles.section}>
      <div className={styles.content}>
        <p className={styles.kicker}>{kicker}</p>
        <h2 className={styles.heading} aria-label={lines.join(" ")}>
          {lines.map((line, index) => (
            <span className={styles.line} key={line}>
              {index ? " " : null}
              <span className={styles.reveal} data-motion="lines">
                {line}
              </span>
            </span>
          ))}
        </h2>
        {ingredients.map(({ asset, className, factor }) => (
          <div className={`${styles.ingredient} ${className}`} key={asset.src} aria-hidden="true">
            <div data-pure-parallax={factor}>
              <ResponsiveArtwork asset={asset} sizes="(min-width: 64.0625rem) 24vw, 32vw" />
            </div>
          </div>
        ))}
      </div>
    </PureGoodnessMotion>
  );
}
