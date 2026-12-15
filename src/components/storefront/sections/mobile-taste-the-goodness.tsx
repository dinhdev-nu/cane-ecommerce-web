import type { Locale } from "@/lib/storefront-locale";
import { tasteCopy } from "./taste-copy";
import { ShopLink } from "../ui/shop-link";
import { ResponsiveArtwork } from "../ui/responsive-artwork";
import { MobileStory } from "../ui/mobile-story";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-taste-the-goodness.module.css";
export function MobileTasteTheGoodness({
  locale,
  withWave = true,
  fromContact = false,
}: {
  locale: Locale;
  withWave?: boolean;
  fromContact?: boolean;
}) {
  const copy = tasteCopy[locale];
  return (
    <MobileStory
      kicker={copy.kicker}
      title={copy.heading}
      className={`${styles.story} ${withWave || fromContact ? "" : styles.catalogJoin}`}
    >
      {withWave && (
        <ResponsiveArtwork
          asset={a.decorations[fromContact ? "contact-wave" : "taste-wave"]}
          className={`${styles.wave} ${fromContact ? styles.contactWave : ""}`}
        />
      )}
      <p data-motion="lines">
        {copy.body[0]}
        <br />
        {copy.body[1]}
        <br />
        {copy.body[2]}
      </p>
      <ShopLink />
      <div className={styles.photo}>
        <ResponsiveArtwork
          asset={a.images["lifestyle-drinking"]}
          alt={copy.alt}
          className={styles.mainPhoto}
        />
        <span className={styles.people}>
          {copy.people.slice(0, 2).join(" ")}
          <br />
          {copy.people.slice(2).join(" ")}
        </span>
        <span className={styles.drink}>
          {copy.drink[0]}
          <br />
          {copy.drink[1]}
        </span>
        <ResponsiveArtwork asset={a.images["purple-cane"]} className={styles.cane} />
        <ResponsiveArtwork asset={a.images["sugar-and-leaves-gen"]} className={styles.leaves} />
        <ResponsiveArtwork asset={a.images["sugar-cubes-and-leaves"]} className={styles.cubes} />
      </div>
    </MobileStory>
  );
}
