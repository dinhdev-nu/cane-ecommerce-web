"use client";
import Image from "next/image";
import Link from "next/link";
import { storefrontAssets } from "@/config/storefront/assets";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { RollingLabel } from "@/components/storefront/ui/rolling-label";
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
  const { activePanel, closePanel, openPanel, panelExited } = useStorefrontUI();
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
      motion="cart"
      onExited={() => panelExited("cart")}
      className={styles.panel}
    >
      <div className={styles.scrollArea}>
        <header className={styles.heading}>
          <h2 id="cart-title">YOUR CART {quantity}</h2>
          <span>TOTAL: {formatPrice(subtotalCents)}</span>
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
                        : formatPrice(product.priceCents).replace(
                            /\.00$/,
                            "",
                          )}{" "}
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
                      <Image
                        src={storefrontAssets.icons.minus.src}
                        alt=""
                        width={17}
                        height={17}
                      />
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
      </div>
      {lines.length > 0 ? (
        <button
          type="button"
          className={styles.checkout}
          data-roll-trigger
          onClick={() => openPanel("checkout")}
          aria-haspopup="dialog"
          aria-controls="storefront-checkout"
        >
          <RollingLabel>CHECKOUT</RollingLabel>
        </button>
      ) : null}
    </StorefrontDialog>
  );
}
