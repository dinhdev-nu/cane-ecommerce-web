"use client";
import { useLocale } from "@/components/storefront/locale";
import Image from "next/image";
import { storefrontAssets } from "@/config/storefront/assets";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { cartCopy } from "../cart-copy";
import { useCartQuantity } from "../cart-provider";
import styles from "./cart.module.css";
export function FloatingCartButton() {
  const copy = cartCopy[useLocale()];
  const quantity = useCartQuantity();
  const { openPanel, activePanel, closePanel } = useStorefrontUI();
  const open = activePanel === "cart";
  return (
    <button
      type="button"
      className={styles.floating}
      data-overlay-control
      data-cart-trigger
      aria-label={open ? copy.close(quantity) : copy.open(quantity)}
      aria-expanded={open}
      aria-controls="storefront-cart"
      onClick={() => (open ? closePanel() : openPanel("cart"))}
    >
      <Image src={storefrontAssets.icons.cart.src} alt="" width={32} height={32} />
      {quantity > 0 ? (
        <span className={styles.badge}>{quantity > 99 ? "99+" : quantity.toString()}</span>
      ) : null}
    </button>
  );
}
