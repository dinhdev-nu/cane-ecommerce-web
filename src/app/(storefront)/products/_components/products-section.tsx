import { Artboard } from "@/components/storefront/ui/artboard";
import { DesignText } from "@/components/storefront/ui/design-text";
import { products } from "@/features/storefront/catalog/products.fixture";
import { ProductCard } from "@/features/storefront/catalog/components/product-card";
import { ProductGridMotion } from "@/features/storefront/catalog/components/product-grid-motion";
import styles from "./products-section.module.css";
// Catalog 470:953. Card wrappers include 61.44px of space above each instance.
export function ProductsSection() {
  return (
    <section
      id="cane-picks"
      className={styles.catalog}
      aria-label="Our finest cane picks"
    >
      <Artboard height={537.88} className={styles.title}>
        <DesignText
          className={styles.kicker}
          box={[52.86, -23.62, 186.36, 39]}
          matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
          font="modak"
          size={43}
          lineHeight={38.71}
          color="#e5ac51"
          outline="#fff"
          outlineWidth={15.36}
        >
          {"THE BEST"}
        </DesignText>
        <DesignText
          className={styles.heading}
          box={[38.4, 38.49, 710, 346]}
          size={230.4}
          lineHeight={172.8}
          color="#e5ac51"
          outline="#fff"
          outlineWidth={15.36}
          as="h2"
        >
          {"OUR FINEST\nCANE PICKS"}
        </DesignText>
        <DesignText
          className={styles.count}
          box={[1422, 342.21, 61, 42]}
          size={27.6}
          lineHeight={41.47}
        >
          {"9 ITEMS"}
        </DesignText>
      </Artboard>
      <header className={styles.flowTitle}>
        <p data-motion="pop">THE BEST</p>
        <h2 data-motion="pop">
          OUR FINEST
          <br />
          CANE PICKS
        </h2>
        <span>{products.length} ITEMS</span>
      </header>
      <ProductGridMotion className={styles.grid}>
        {products.map((product) => (
          <div key={product.id} data-product-reveal>
            <ProductCard product={product} />
          </div>
        ))}
      </ProductGridMotion>
    </section>
  );
}
