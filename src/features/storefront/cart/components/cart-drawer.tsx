"use client";
import Image from "next/image";
import Link from "next/link";
import { storefrontAssets } from "@/config/storefront/assets";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import {
  useCartStore,
  useCartQuantity,
  useCartCatalog,
  useCartActions,
} from "../cart-provider";
import { formatPrice, getCartSummary } from "../utils";
import styles from "./cart.module.css";

export function CartDrawer() {
  const { activePanel, closePanel } = useStorefrontUI();
  const lines = useCartStore((state) => state.lines);
  const quantity = useCartQuantity();
  const productsById = useCartCatalog();
  const { subtotalCents, unpricedQuantity } = getCartSummary(
    lines,
    productsById,
  );
  const { setQuantity, removeItem } = useCartActions();
  return (
    <StorefrontDialog
      id="storefront-cart"
      labelId="cart-title"
      open={activePanel === "cart"}
      onClose={closePanel}
      className={styles.panel}
    >
      <header className={styles.heading}>
        <h2 id="cart-title">YOUR CART {quantity}</h2>
        <span>TOTAL: {formatPrice(subtotalCents)}</span>
        <button type="button" onClick={closePanel} aria-label="Close cart">
          <Image
            src={storefrontAssets.icons.close.src}
            width={16}
            height={16}
            alt=""
          />
        </button>
      </header>
      <p className={styles.ready}>
        {lines.length
          ? "YOUR GOODNESS IS READY."
          : "YOUR CART IS WAITING FOR GOODNESS."}
      </p>
      {lines.length === 0 ? (
        <Link href="/products" onClick={closePanel} className={styles.browse}>
          EXPLORE CANE PICKS
        </Link>
      ) : (
        <ul className={styles.lines}>
          {lines.map((line) => {
            const product = productsById.get(line.productId);
            if (!product) return null;
            return (
              <li key={line.productId} className={styles.line}>
                <div>
                  <h3>{product.name}</h3>
                  <p>
                    {product.priceCents === null
                      ? "PRICE TO BE CONFIRMED"
                      : formatPrice(product.priceCents)}{" "}
                    · QTY {line.quantity}
                  </p>
                </div>
                <div className={styles.controls}>
                  <button
                    type="button"
                    aria-label={`Decrease ${product.name} quantity`}
                    onClick={() =>
                      setQuantity(line.productId, line.quantity - 1)
                    }
                  >
                    −
                  </button>
                  <span>{line.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${product.name} quantity`}
                    onClick={() =>
                      setQuantity(line.productId, line.quantity + 1)
                    }
                  >
                    +
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${product.name}`}
                    onClick={() => removeItem(line.productId)}
                  >
                    <Image
                      src={storefrontAssets.icons.trash.src}
                      alt=""
                      width={17}
                      height={17}
                    />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {unpricedQuantity > 0 ? (
        <p className={styles.pending}>
          {unpricedQuantity} item(s) awaiting price; excluded from the total.
        </p>
      ) : null}
      {lines.length > 0 ? (
        <button
          type="button"
          className={styles.checkout}
          disabled
          title="Checkout coming soon"
        >
          CHECKOUT
        </button>
      ) : null}
    </StorefrontDialog>
  );
}
