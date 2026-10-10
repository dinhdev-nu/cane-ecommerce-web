"use client";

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
  const railRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  useAutoplayRail(railRef, groupRef);

  return (
    <div className={`${styles.root} ${className}`}>
      <div
        ref={railRef}
        className={styles.viewport}
        role="region"
        aria-label="Our classics; automatically scrolling products"
      >
        <div className={styles.track}>
          <div ref={groupRef} className={`${styles.group} ${groupClassName}`}>
            {children}
          </div>
          <div
            className={`${styles.group} ${groupClassName}`}
            aria-hidden="true"
          >
            {repeated}
          </div>
        </div>
      </div>
    </div>
  );
}
