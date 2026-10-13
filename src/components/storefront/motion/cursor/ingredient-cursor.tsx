"use client";

import { useRef } from "react";
import Image from "next/image";
import { storefrontAssets } from "@/config/storefront/assets";
import { useIngredientCursor } from "./use-ingredient-cursor";
import styles from "./ingredient-cursor.module.css";

const ingredients = [
  storefrontAssets.images.kumquat,
  storefrontAssets.images["purple-cane"],
  storefrontAssets.images["sugar-cubes-and-leaves"],
  storefrontAssets.images["peeled-cane-segments-gen-from-reference"],
] as const;

/** A decorative follower: native cursors and all pointer targets stay intact. */
export function IngredientCursor() {
  const ref = useRef<HTMLDivElement>(null);
  useIngredientCursor(ref);

  return (
    <div ref={ref} className={styles.cursor} aria-hidden="true">
      <svg className={styles.rope} focusable="false">
        <path
          data-cursor-rope
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
        />
      </svg>
      {ingredients.map((ingredient, index) => (
        <div
          key={ingredient.src}
          className={styles.token}
          data-cursor-token={index}
        >
          <div className={styles.ingredient}>
            <Image
              src={ingredient.src}
              width={28}
              height={28}
              sizes="32px"
              alt=""
              draggable={false}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
