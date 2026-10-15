import { ShopLink } from "../ui/shop-link";
import { ResponsiveArtwork } from "../ui/responsive-artwork";
import { MobileStory } from "../ui/mobile-story";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-taste-the-goodness.module.css";
export function MobileTasteTheGoodness({ withWave = true, fromContact = false }: { withWave?: boolean; fromContact?: boolean }) {
  return (
    <MobileStory
      kicker="TAKE A BRIGHTER DAY"
      title={"TASTE THE\nGOODNESS"}
      className={`${styles.story} ${withWave || fromContact ? "" : styles.catalogJoin}`}
    >
      {withWave && (
        <ResponsiveArtwork
          asset={a.decorations[fromContact ? "contact-wave" : "taste-wave"]}
          className={`${styles.wave} ${fromContact ? styles.contactWave : ""}`}
        />
      )}
      <p data-motion="lines">
        PURE FLAVOR. REAL BENEFITS.
        <br />
        MORE GOOD TOGETHER FROM CANE
        <br />
        IN EVERY SIP AND BITE.
      </p>
      <ShopLink />
      <div className={styles.photo}>
        <ResponsiveArtwork
          asset={a.images["lifestyle-drinking"]}
          alt="Enjoying fresh cane juice"
          className={styles.mainPhoto}
        />
        <span className={styles.people}>
          SWEET PEOPLE
          <br />
          HAPPIER DAYS
        </span>
        <span className={styles.drink}>
          MORE
          <br />
          THAN A DRINK
        </span>
        <ResponsiveArtwork
          asset={a.images["purple-cane"]}
          className={styles.cane}
        />
        <ResponsiveArtwork
          asset={a.images["sugar-and-leaves-gen"]}
          className={styles.leaves}
        />
        <ResponsiveArtwork
          asset={a.images["sugar-cubes-and-leaves"]}
          className={styles.cubes}
        />
      </div>
    </MobileStory>
  );
}
