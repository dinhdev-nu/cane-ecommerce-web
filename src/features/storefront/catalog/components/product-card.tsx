import Image from "next/image";
import type { Locale } from "@/lib/storefront-locale";
import { catalogCopy } from "../catalog-copy";
import type { Product } from "../types";
import { AddToCartButton } from "./add-to-cart-button";
import { ProductInfo } from "./product-info";
import { ProductPrice } from "./product-price";
import styles from "./product-card.module.css";

/** Keep the existing card presentation while commerce data is connected separately. */
export function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const copy = catalogCopy[locale];
  return (
    <article
      className={styles.card}
      data-product-card
      aria-labelledby={`product-${product.id}`}
      aria-describedby={`product-${product.id}-info`}
    >
      <p id={`product-${product.id}-info`} className="sr-only">
        {product.description}
        {copy.unitDescription(product.unitLabel)}
      </p>
      <div className={styles.checker} aria-hidden />
      <div className={styles.image}>
        <Image
          src={product.image.src}
          alt={product.name}
          fill
          sizes="(max-width: 767px) 80vw, (max-width: 1024px) 40vw, 27vw"
          style={{ objectFit: "contain" }}
        />
      </div>
      <div className={styles.caption}>
        <h3 id={`product-${product.id}`}>{product.name}</h3>
        <ProductPrice sku={product.id} />
      </div>
      <ProductInfo
        id={product.id}
        name={product.name}
        format={product.format}
        use={product.use}
        unitLabel={product.unitLabel}
      />
      <AddToCartButton id={product.id} name={product.name} />
    </article>
  );
}
