"use client";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { storefrontAssets } from "@/config/storefront/assets";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { RollingLabel } from "@/components/storefront/ui/rolling-label";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { useCartStore, useCartQuantity, useCartCatalog, useCartActions } from "../cart-provider";
import styles from "./cart.module.css";
import { usePrices } from "../../catalog/hooks/use-prices";
import { pricesKey } from "../../catalog/prices-api";
import { shopKey } from "../../shop/api";
import { cartSubtotal } from "../pricing";
import { formatVnd, lineAmount } from "@/lib/money";

export function CartDrawer() {
  const { activePanel, closePanel, openPanel, panelExited } = useStorefrontUI();
  const lines = useCartStore((state) => state.lines);
  const quantity = useCartQuantity();
  const productsById = useCartCatalog();
  const { setQuantity, removeItem } = useCartActions();
  const client = useQueryClient();
  const prices = usePrices(lines.length > 0);
  const { refetch } = prices;
  const open = activePanel === "cart";
  useEffect(() => {
    if (open) void refetch({ cancelRefetch: false });
  }, [open, refetch]);
  const usablePrices = prices.isError ? undefined : prices.data;
  const subtotal = cartSubtotal(lines, usablePrices);
  return (
    <StorefrontDialog
      id="storefront-cart"
      labelId="cart-title"
      open={activePanel === "cart"}
      onClose={closePanel}
      motion="cart"
      onExited={() => panelExited("cart")}
      className={`${styles.panel} storefront-copyable`}
    >
      <header className={styles.heading}>
        <h2 id="cart-title">YOUR CART {quantity.toString()}</h2>
        <span data-cart-total aria-live="polite">
          ESTIMATE: {lines.length && subtotal !== null ? formatVnd(subtotal) : "—"}
        </span>
      </header>
      <div className={styles.scrollArea}>
        <p className={styles.ready}>
          {lines.length ? "YOUR GOODNESS PICKS." : "YOUR CART IS WAITING FOR GOODNESS."}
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
              const price = usablePrices?.items.find(
                (item) => item.sku === line.productId,
              )?.priceVnd;
              const amount = lineAmount(price, line.quantity);
              return (
                <li key={line.productId} className={styles.line}>
                  <div>
                    <h3>{product.name}</h3>
                    <p>
                      {product.unitLabel} · QTY {line.quantity}
                    </p>
                    <p data-cart-line-price>
                      {price === undefined ? "Price unavailable" : `${formatVnd(price)} each`} ·{" "}
                      {amount === null ? "—" : formatVnd(amount)}
                    </p>
                  </div>
                  <div className={styles.controls}>
                    <button
                      type="button"
                      aria-label={`Decrease ${product.name} quantity`}
                      onClick={() => setQuantity(line.productId, line.quantity - 1)}
                    >
                      <Image src={storefrontAssets.icons.minus.src} alt="" width={17} height={17} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${product.name}`}
                      onClick={() => removeItem(line.productId)}
                    >
                      <Image src={storefrontAssets.icons.trash.src} alt="" width={17} height={17} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {lines.length > 0 ? (
          <p className={styles.pending}>
            {subtotal === null ? (
              <>
                The entire estimate is unavailable.{" "}
                <button
                  type="button"
                  disabled={prices.isFetching}
                  onClick={() => void refetch({ cancelRefetch: false })}
                >
                  Retry prices
                </button>
              </>
            ) : (
              "Estimate excludes delivery. Adding items does not reserve stock. Final price and availability are checked at checkout."
            )}
          </p>
        ) : null}
      </div>
      {lines.length > 0 ? (
        <button
          type="button"
          className={styles.checkout}
          data-roll-trigger
          onClick={() => {
            // WP03 must request a server quote; this refresh never authorizes a price or order.
            void client.invalidateQueries({ queryKey: pricesKey });
            void client.invalidateQueries({ queryKey: shopKey });
            openPanel("checkout");
          }}
          aria-haspopup="dialog"
          aria-controls="storefront-checkout"
        >
          <RollingLabel>CHECKOUT</RollingLabel>
        </button>
      ) : null}
    </StorefrontDialog>
  );
}
