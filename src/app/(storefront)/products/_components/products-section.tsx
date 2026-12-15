import { Artboard } from "@/components/storefront/ui/artboard";
import { DesignText } from "@/components/storefront/ui/design-text";
import { localizedProducts } from "@/features/storefront/catalog/catalog";
import type { Locale } from "@/lib/storefront-locale";
import { ProductCard } from "@/features/storefront/catalog/components/product-card";
import { ProductGridMotion } from "@/features/storefront/catalog/components/product-grid-motion";
import { productsCopy } from "./products-copy";
import styles from "./products-section.module.css";

// Catalog 470:953. Card wrappers include 61.44px of space above each instance.
export function ProductsSection({ locale }: { locale: Locale }) {
  const products = localizedProducts(locale);
  const copy = productsCopy[locale].catalog;
  const count = copy.count(products.length);
  return (
    <section id="cane-picks" className={styles.catalog} aria-label={copy.label}>
      <Artboard height={537.88} className={styles.title}>
        <DesignText
          className={styles.kicker}
          box={[52.86, -23.62, 186.36, 39]}
          matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
          font="modak"
          size="2.8vw"
          lineHeight="0.9"
          color="#e5ac51"
          outline="#fff"
          outlineWidth="1vw"
        >
          {copy.kicker}
        </DesignText>
        <DesignText
          className={styles.heading}
          box={[38.4, 38.49, 710, 346]}
          size="15vw"
          lineHeight="0.75"
          color="#e5ac51"
          outline="#fff"
          outlineWidth="1vw"
          as="h2"
        >
          {copy.heading.join("\n")}
        </DesignText>
        <DesignText
          className={styles.count}
          box={[1422, 342.21, 61, 42]}
          size={27.6}
          lineHeight={41.47}
        >
          {count}
        </DesignText>
      </Artboard>
      <header className={styles.flowTitle}>
        <p data-motion="pop">{copy.kicker}</p>
        <h2 data-motion="pop">
          {copy.heading[0]}
          <br />
          {copy.heading[1]}
        </h2>
        <span>{count}</span>
      </header>
      <ProductGridMotion className={styles.grid}>
        {products.map((product) => (
          <div key={product.id} data-product-reveal>
            <ProductCard product={product} locale={locale} />
          </div>
        ))}
      </ProductGridMotion>
    </section>
  );
}
