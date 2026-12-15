"use client";
import { useLocale } from "@/components/storefront/locale";
import { shellCopy } from "@/components/storefront/shell-copy";

import { useRef, type ReactNode } from "react";
import { useAutoplayRail } from "./use-autoplay-rail";
import styles from "./autoplay-rail.module.css";

export function AutoplayRail({
  children,
  repeated,
  className = "",
  groupClassName = "",
}: {
  children: ReactNode;
  repeated: ReactNode;
  className?: string;
  groupClassName?: string;
}) {
  const copy = shellCopy[useLocale()];
  const railRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useAutoplayRail(railRef, groupRef, trackRef);

  return (
    <div className={`${styles.root} ${className}`}>
      <div
        ref={railRef}
        className={styles.viewport}
        role="region"
        aria-label={copy.classicsCarousel}
        tabIndex={0}
      >
        <div ref={trackRef} className={styles.track} data-autoplay-track>
          <div ref={groupRef} className={`${styles.group} ${groupClassName}`}>
            {children}
          </div>
          <div className={`${styles.group} ${groupClassName}`} aria-hidden="true">
            {repeated}
          </div>
        </div>
      </div>
    </div>
  );
}
