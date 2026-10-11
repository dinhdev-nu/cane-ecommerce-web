import { storefrontAssets as a } from "@/config/storefront/assets";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { ShopLink } from "@/components/storefront/ui/shop-link";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ClassicsCarousel } from "./classics-carousel";
import styles from "./mobile-sections.module.css";
const highlights = [
  {
    image: a.images["take-away-ho-chi-minh-product"],
    name: "BOTTLED CANE JUICE",
    copy: "Fresh Purple Cane Juice · 300 ml",
  },
  {
    image: a.images["our-classics-product-01"],
    name: "CANE CANDY",
    copy: "Sweet sugarcane treats · 150 g",
  },
];
export function MobileClassics() {
  return (
    <MobileStory className={styles.classics}>
      <div className={styles.classicsIntro}>
        <p className={styles.classicsKicker}>OUR CLASSICS</p>
        <h2 className={styles.classicsHeading}>
          FRESH · JUICY
          <br />
          PURE CANE
        </h2>
        <p className={styles.classicsCopy}>
          Freshly pressed cane juice, golden syrup, tea and naturally sweet treats
          — made for everyday refreshment.
        </p>
      </div>
      <div className={styles.classicsAction}>
        <ShopLink />
      </div>
      <div className={styles.highlights}>
        {highlights.map((item) => (
          <div key={item.name}>
            <span className={styles.new}>NEW</span>
            <ResponsiveArtwork asset={item.image} />
            <h3>{item.name}</h3>
            <p>{item.copy}</p>
          </div>
        ))}
      </div>
      <div className={styles.railFrame}>
        <ClassicsCarousel />
        <div className={styles.edgeFade} aria-hidden="true">
          <ResponsiveArtwork
            asset={a.decorations["classics-edge-fade"]}
            className={styles.edgeFadeArtwork}
          />
        </div>
      </div>
      <ResponsiveArtwork
        asset={a.decorations["our-classics-transition"]}
        className={styles.classicsWave}
      />
    </MobileStory>
  );
}
