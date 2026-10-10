"use client";

import { useRef } from "react";
import { gazeMatrices, gazePathIds } from "@/lib/motion/gaze";
import { positionStyle, type DesignBox } from "../../ui/artboard";
import { useEyeTracking } from "./use-eye-tracking";
import styles from "./eyes.module.css";

/** Original vector geometry; the Figma variants differ only in these six matrices. */
export function AnimatedEyes({ box }: { box: DesignBox }) {
  const ref = useRef<HTMLDivElement>(null);
  useEyeTracking(ref);
  return (
    <div ref={ref} style={positionStyle(box)} data-gaze="Rest" aria-hidden>
      <svg viewBox="0 0 1520.800049 1235.000031" className={styles.art}>
        {gazePathIds.map((id, i) => (
          <g
            key={id}
            data-gaze-part
            className={styles.part}
            style={{ transform: `matrix(${gazeMatrices.Rest[i].join(",")})` }}
          >
            <use href={`/svg/decorations/gaze/gaze-rest.svg#${id}`} />
          </g>
        ))}
      </svg>
    </div>
  );
}
