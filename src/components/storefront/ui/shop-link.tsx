"use client";

import Link from "next/link";
import { useRef } from "react";
import { useBlobMorph } from "../motion/buttons/use-blob-morph";
import { shopBlob } from "@/lib/motion/shop-blob";
import { StickerSurface } from "../motion/stickers/sticker-surface";
import { designUnit, positionStyle, type DesignBox } from "./artboard";
import styles from "./shop-link.module.css";
export function ShopLink({ box }: { box?: DesignBox }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useBlobMorph(ref);
  return (
    <Link
      href="/products"
      aria-label="SHOP NOW"
      ref={ref}
      className={`${styles.link} ${box ? "" : styles.mobile}`}
      style={
        box
          ? {
              ...positionStyle(box),
              fontSize: designUnit(27.6),
            }
          : undefined
      }
    >
      <StickerSurface>
        <svg
          className={styles.shape}
          viewBox={shopBlob.viewBox}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            data-blob-path
            d={shopBlob.normal}
            transform="translate(3.3759 1.8432)"
            fill="var(--cane-color-green)"
            stroke="white"
            strokeWidth="2.676"
          />
        </svg>
        <span className={styles.label}>SHOP NOW</span>
      </StickerSurface>
    </Link>
  );
}
