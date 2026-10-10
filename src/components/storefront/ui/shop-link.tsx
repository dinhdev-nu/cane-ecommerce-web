"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { useBlobMorph } from "../motion/buttons/use-blob-morph";
import { shopBlob } from "@/lib/motion/shop-blob";
import { designUnit, positionStyle, type DesignBox } from "./artboard";
import styles from "./shop-link.module.css";
export function ShopLink({ box }: { box?: DesignBox }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const clipId = useId();
  useBlobMorph(ref);
  return (
    <Link
      href="/products"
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
      <svg
        className={styles.shape}
        viewBox={shopBlob.viewBox}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="203.23" height="87.55" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <path
            data-blob-path
            d={shopBlob.normal}
            transform="translate(3.3759 1.8432)"
            fill="var(--cane-color-green)"
            stroke="white"
            strokeWidth="2.676"
          />
        </g>
      </svg>
      <span className={styles.label}>SHOP NOW</span>
    </Link>
  );
}
