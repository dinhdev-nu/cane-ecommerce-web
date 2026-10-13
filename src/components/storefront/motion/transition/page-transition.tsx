"use client";

import { useRef } from "react";
import { hiddenTransitionWave } from "@/lib/motion/transition-config";
import { usePageTransition } from "./use-page-transition";
import styles from "./page-transition.module.css";

/** Mount once beside route content in the shared storefront layout. */
export function PageTransition() {
  const ref = useRef<HTMLDivElement>(null);
  usePageTransition(ref);

  return (
    <div ref={ref} className={styles.curtain} aria-hidden="true">
      {[styles.green, styles.lime, styles.cream].map((color, index) => (
        <svg
          key={color}
          className={styles.wave}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          focusable="false"
        >
          <path
            className={color}
            data-transition-wave={index}
            d={hiddenTransitionWave}
          />
        </svg>
      ))}
      <div className={styles.label} data-transition-label>
        Refreshing...
      </div>
    </div>
  );
}
