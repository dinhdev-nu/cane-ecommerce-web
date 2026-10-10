import Image from "next/image";
import type { Product } from "../types";
import { AddToCartButton } from "./add-to-cart-button";
import styles from "./product-card.module.css";

/** Default / Hover variants from Figma CANE / Product Card (493:4421). */
export function ProductCard({ product }: { product: Product }) {
  return (
    <article
      className={styles.card}
      aria-labelledby={`product-${product.id}`}
      aria-describedby={`product-${product.id}-info`}
    >
      <p id={`product-${product.id}-info`} className="sr-only">
        Source: cane. Format: {product.format}. Use: {product.use}.
      </p>
      <div className={styles.checker} aria-hidden />
      <div className={styles.image}>
        <Image
          src={product.image.src}
          alt={product.name}
          fill
          sizes="(max-width: 767px) 80vw, (max-width: 1023px) 40vw, 27vw"
          style={{ objectFit: "contain" }}
        />
      </div>
      <div className={styles.caption}>
        <h3 id={`product-${product.id}`}>{product.name}</h3>
        {product.priceCents !== null ? (
          <span>${product.priceCents / 100}</span>
        ) : (
          <span className="sr-only">Price to be confirmed</span>
        )}
      </div>
      <div className={styles.info} aria-hidden>
        <div className={styles.infoTitle}>
          <span>PRODUCT INFO</span>
          <span>CANE</span>
        </div>
        <div className={styles.specs}>
          <div>
            SOURCE<strong>CANE</strong>
          </div>
          <div>
            FORMAT<strong>{product.format}</strong>
          </div>
          <div>
            USE<strong>{product.use}</strong>
          </div>
        </div>
        <div className={styles.infoFoot}>
          <span>CANE RANGE</span>
          <span>MORE GOOD</span>
        </div>
      </div>
      <AddToCartButton id={product.id} name={product.name} />
    </article>
  );
}
