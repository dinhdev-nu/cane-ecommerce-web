"use client";
import Image from "next/image";
import { storefrontAssets } from "@/config/storefront/assets";
import { useCartActions } from "../../cart/cart-provider";
import type { ProductId } from "../types";
import styles from "./product-card.module.css";
export function AddToCartButton({ id, name }: { id: ProductId; name: string }) {
  const { addItem } = useCartActions();
  return (
    <button
      type="button"
      className={styles.add}
      aria-label={`Add ${name} to cart`}
      onClick={() => addItem(id)}
    >
      <Image
        src={storefrontAssets.icons.plus.src}
        width={31}
        height={31}
        alt=""
      />
    </button>
  );
}
