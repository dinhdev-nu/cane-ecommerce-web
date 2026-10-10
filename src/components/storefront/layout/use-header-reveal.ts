"use client";

import { useEffect, type RefObject } from "react";

/** Panels preserve visibility; scrolling and direct navigation focus control it. */
export function useHeaderReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let lastY = Math.max(0, window.scrollY);
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      if (y <= header.offsetHeight || delta < 0)
        header.dataset.hidden = "false";
      else if (delta > 0) header.dataset.hidden = "true";
      lastY = y;
    };
    update();
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Keyboard navigation can reveal its own controls without involving panels.
    const onFocus = () => {
      header.dataset.hidden = "false";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      header.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}
