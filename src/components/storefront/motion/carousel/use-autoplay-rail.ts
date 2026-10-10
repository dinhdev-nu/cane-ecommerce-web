"use client";

import type { RefObject } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);
const PIXELS_PER_SECOND = 36;

/** A continuous loop; resizing preserves the current position in the product set. */
export function useAutoplayRail(
  railRef: RefObject<HTMLDivElement | null>,
  groupRef: RefObject<HTMLDivElement | null>,
) {
  useGSAP((_, contextSafe) => {
    const rail = railRef.current;
    const group = groupRef.current;
    if (!rail || !group || !contextSafe) return;
    let tween: gsap.core.Tween | null = null;
    let period = 0;

    const measure = contextSafe(() => {
      const width = group.offsetWidth;
      if (!width || width === period) return;
      const previousWidth = period || width;
      const progress = (rail.scrollLeft % previousWidth) / previousWidth;
      tween?.kill();
      period = width;
      const position = { x: 0 };
      tween = gsap.to(position, {
        x: period,
        duration: period / PIXELS_PER_SECOND,
        ease: "none",
        repeat: -1,
        onUpdate: () => {
          rail.scrollLeft = position.x;
        },
      });
      tween.totalTime(progress * tween.duration());
    });
    measure();
    const resize = new ResizeObserver(() => measure());
    resize.observe(group);
    return () => {
      resize.disconnect();
      tween?.kill();
    };
  }, { scope: railRef });
}
