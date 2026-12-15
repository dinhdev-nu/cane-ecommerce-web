"use client";
import { useLocale } from "@/components/storefront/locale";
import { shellCopy } from "@/components/storefront/shell-copy";
import { localizedPath } from "@/lib/storefront-locale";

import Link from "next/link";
import { useRef } from "react";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { useBlobMorph } from "../motion/buttons/use-blob-morph";
import { shopBlob } from "@/lib/motion/shop-blob";
import { StickerSurface } from "../motion/stickers/sticker-surface";
import { designUnit, positionStyle, type DesignBox } from "./artboard";
import styles from "./shop-link.module.css";
export function ShopLink({ box, tone = "green" }: { box?: DesignBox; tone?: "green" | "cream" }) {
  const locale = useLocale();
  const label = shellCopy[locale].shopNow;
  const ref = useRef<HTMLAnchorElement>(null);
  useBlobMorph(ref);
  return (
    <Link
      href={localizedPath(storefrontRoutes.products, locale)}
      aria-label={label}
      ref={ref}
      data-tone={tone}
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
            fill="var(--shop-fill)"
            stroke="var(--shop-stroke)"
            strokeWidth="2.676"
          />
        </svg>
        <span className={styles.label}>{label}</span>
      </StickerSurface>
    </Link>
  );
}
