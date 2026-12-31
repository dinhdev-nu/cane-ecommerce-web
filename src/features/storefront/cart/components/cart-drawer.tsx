"use client";
import { useLocale } from "@/components/storefront/locale";
import { localizedPath } from "@/lib/storefront-locale";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { storefrontAssets } from "@/config/storefront/assets";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { PanelNote, WarningIcon } from "../../commerce/panel";
import { RollingLabel } from "@/components/storefront/ui/rolling-label";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { commerceCopy, displayAmount } from "../../commerce-copy";
import { cartCopy } from "../cart-copy";
import { useCartStore, useCartQuantity, useCartCatalog, useCartActions } from "../cart-provider";
import styles from "./cart.module.css";
import { usePrices } from "../../catalog/hooks/use-prices";
import { pricesKey } from "../../catalog/prices-api";
import { shopKey } from "../../shop/api";
import { cartSubtotal } from "../pricing";
import { formatVnd, lineAmount } from "@/lib/money";

const sugarcane = storefrontAssets.images["contact-sugarcane"];

export function CartDrawer() {
  const locale = useLocale();
  const copy = cartCopy[locale];
  const common = commerceCopy[locale];
  const { activePanel, closePanel, openPanel, panelExited } = useStorefrontUI();
  const lines = useCartStore((state) => state.lines);
  const quantity = useCartQuantity();
  const productsById = useCartCatalog();
  const { setQuantity, removeItem, refresh } = useCartActions();
  const client = useQueryClient();
  const prices = usePrices(lines.length > 0);
  const { refetch } = prices;
  const open = activePanel === "cart";
  useEffect(() => {
    if (open) void refetch({ cancelRefetch: false });
  }, [open, refetch]);
  const usablePrices = prices.isError ? undefined : prices.data;
  const subtotal = cartSubtotal(lines, usablePrices);
  const loadingPrices = prices.isPending || prices.isFetching;
  const missingPrice = loadingPrices ? "—" : common.priceUnavailable;
  return (
    <StorefrontDialog
      id="storefront-cart"
      labelId="cart-title"
      open={open}
      onClose={closePanel}
      motion="cart"
      onExited={() => panelExited("cart")}
      className={`${styles.panel} storefront-copyable`}
    >
      <header className={styles.heading}>
        <h2 id="cart-title">
          {copy.title} {quantity.toString()}
        </h2>
        <span data-cart-total aria-live="polite">
          {copy.estimate}: {lines.length && subtotal !== null ? formatVnd(subtotal) : "—"}
        </span>
      </header>
      <div className={styles.scrollArea} data-panel-flow="">
        <p className={styles.ready}>{lines.length ? copy.selection : copy.empty}</p>
        {lines.length === 0 ? (
          <div className={styles.empty} data-cart-empty="">
            <Image
              src={sugarcane.src}
              width={sugarcane.width}
              height={sugarcane.height}
              sizes="132px"
              alt=""
            />
            <h3>{copy.emptyTitle}</h3>
            <p>{copy.suggestion}</p>
            <Link
              href={localizedPath("/products", locale)}
              onClick={closePanel}
              className={styles.browse}
            >
              {copy.browse}
            </Link>
          </div>
        ) : (
          <ul className={styles.lines} data-panel-flow="">
            {lines.map((line) => {
              const product = productsById.get(line.productId);
              if (!product) return null;
              const price = usablePrices?.items.find(
                (item) => item.sku === line.productId,
              )?.priceVnd;
              const amount = lineAmount(price, line.quantity);
              return (
                <li key={line.productId} className={styles.line} data-quantity={line.quantity}>
                  <Image src={product.image.src} width={46} height={68} alt="" />
                  <div>
                    <h3>{product.name}</h3>
                    <p>
                      {product.unitLabel} ·{" "}
                      {price === undefined || amount === null
                        ? copy.quantity + " " + line.quantity
                        : line.quantity + " × " + displayAmount(price, locale)}
                    </p>
                    <span data-cart-line-price>
                      {price === undefined
                        ? missingPrice
                        : amount === null
                          ? copy.unitPrice(displayAmount(price, locale)) + " · —"
                          : displayAmount(amount, locale)}
                    </span>
                  </div>
                  <div className={styles.controls}>
                    <button
                      type="button"
                      aria-label={copy.decrease(product.name)}
                      onClick={() => setQuantity(line.productId, line.quantity - 1)}
                    >
                      <span
                        aria-hidden="true"
                        style={{ maskImage: "url(" + storefrontAssets.icons.minus.src + ")" }}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={copy.remove(product.name)}
                      onClick={() => removeItem(line.productId)}
                    >
                      <span
                        aria-hidden="true"
                        style={{ maskImage: "url(" + storefrontAssets.icons.trash.src + ")" }}
                      />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {lines.length > 0 ? (
          <>
            {subtotal === null && (
              <div role="status" className={styles.priceStatus}>
                {loadingPrices ? (
                  <PanelNote icon="clock">{copy.loadingPrices}</PanelNote>
                ) : (
                  <>
                    <span>
                      <WarningIcon />
                      {copy.estimateUnavailable}
                    </span>
                    <button type="button" onClick={() => void refetch({ cancelRefetch: false })}>
                      <PanelIcon name="refresh" />
                      {copy.retryPrices}
                    </button>
                  </>
                )}
              </div>
            )}
            <PanelNote className={styles.estimateNote}>{copy.estimateNote}</PanelNote>
          </>
        ) : null}
      </div>
      {lines.length > 0 ? (
        <button
          type="button"
          className={styles.checkout}
          data-roll-trigger
          onClick={() => {
            if (!refresh().length) return;
            // WP03 must request a server quote; this refresh never authorizes a price or order.
            void client.invalidateQueries({ queryKey: pricesKey });
            void client.invalidateQueries({ queryKey: shopKey });
            openPanel("checkout");
          }}
          aria-haspopup="dialog"
          aria-controls="storefront-checkout"
        >
          <RollingLabel>{common.checkout}</RollingLabel>
        </button>
      ) : null}
    </StorefrontDialog>
  );
}
