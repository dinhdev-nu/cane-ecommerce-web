import { storefrontAssets as a } from "@/config/storefront/assets";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import styles from "./mobile-products-hero.module.css";
export function MobileProductsHero() {
  return (
    <section className={styles.hero} aria-label="Sweet Cane products">
      <ResponsiveArtwork
        asset={a.images["menu-hero"]}
        className={styles.background}
        eager
        sizes="(min-width: 1025px) 1px, 100vw"
      />
      <div className={styles.content}>
        <h1>SWEET CANE</h1>
      </div>
      <ResponsiveArtwork
        asset={a.decorations["products-top-wave"]}
        className={styles.wave}
        eager
      />
    </section>
  );
}
