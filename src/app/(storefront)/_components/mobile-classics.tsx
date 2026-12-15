import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { ShopLink } from "@/components/storefront/ui/shop-link";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ClassicsCarousel } from "./classics-carousel";
import { ClassicsBadge } from "./classics-badge";
import styles from "./mobile-sections.module.css";
export function MobileClassics({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].classics;
  const highlights = [
    { image: a.images["take-away-ho-chi-minh-product"], ...copy.bottle },
    { image: a.images["our-classics-product-01"], ...copy.candy },
  ];
  return (
    <MobileStory className={styles.classics}>
      <div className={styles.classicsIntro}>
        <p className={styles.classicsKicker} data-motion="pop">
          {copy.kicker}
        </p>
        <h2 className={styles.classicsHeading} data-motion="pop">
          {copy.heading[0]}
          <br />
          {copy.heading[1]}
        </h2>
        <p className={styles.classicsCopy} data-motion="lines">
          {copy.intro.join(" ")}
        </p>
      </div>
      <div className={styles.classicsAction}>
        <ShopLink />
      </div>
      <div className={styles.highlights}>
        {highlights.map((item) => (
          <div key={item.name}>
            <ClassicsBadge className={styles.new}>{copy.badge}</ClassicsBadge>
            <ResponsiveArtwork asset={item.image} motion="inertia" />
            <h3>{item.name}</h3>
            <p>{item.copy}</p>
          </div>
        ))}
      </div>
      <div className={styles.railFrame}>
        <ClassicsCarousel locale={locale} />
        <div className={styles.edgeFade} aria-hidden="true">
          <ResponsiveArtwork
            asset={a.decorations["classics-edge-fade"]}
            className={styles.edgeFadeArtwork}
          />
        </div>
      </div>
    </MobileStory>
  );
}
