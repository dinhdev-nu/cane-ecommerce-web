"use client";

import { useEffect } from "react";

/** The storefront UI provider permits one active modal at a time. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const { body, documentElement: root } = document;
    const overflow = body.style.overflow;
    const paddingRight = body.style.paddingRight;
    const previousGap = root.style.getPropertyValue("--scrollbar-gap");
    const gap = Math.max(0, window.innerWidth - root.clientWidth);
    const padding = Number.parseFloat(getComputedStyle(body).paddingRight) || 0;

    body.style.overflow = "hidden";
    body.style.paddingRight = `${padding + gap}px`;
    // Fixed controls can use this compensation to keep their position unchanged.
    root.style.setProperty("--scrollbar-gap", `${gap}px`);

    return () => {
      body.style.overflow = overflow;
      body.style.paddingRight = paddingRight;
      if (previousGap) root.style.setProperty("--scrollbar-gap", previousGap);
      else root.style.removeProperty("--scrollbar-gap");
    };
  }, [locked]);
}
