"use client";
import Image from "next/image";
import { storefrontAssets } from "@/config/storefront/assets";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { useCartQuantity } from "../cart-provider";
import styles from "./cart.module.css";
export function FloatingCartButton() {
  const quantity = useCartQuantity();
  const { openPanel, activePanel, closePanel } = useStorefrontUI();
  return (
    <button
      type="button"
      className={styles.floating}
      data-overlay-control
      data-cart-trigger
      aria-label={`${activePanel === "cart" ? "Close" : "Open"} cart, ${quantity} items`}
      aria-expanded={activePanel === "cart"}
      aria-controls="storefront-cart"
      onClick={() =>
        activePanel === "cart" ? closePanel() : openPanel("cart")
      }
    >
      <Image
        src={storefrontAssets.icons.cart.src}
        alt=""
        width={32}
        height={32}
      />
      {quantity > 0 ? (
        <span className={styles.badge}>{quantity > 99 ? "99+" : quantity}</span>
      ) : null}
    </button>
  );
}
