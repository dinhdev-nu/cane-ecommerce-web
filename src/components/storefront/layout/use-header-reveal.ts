"use client";

import { useEffect, type RefObject } from "react";

/** Panels preserve visibility; scrolling and direct navigation focus control it. */
export function useHeaderReveal(ref: RefObject<HTMLElement | null>, pathname: string) {
  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let lastY = Math.max(0, window.scrollY);
    let frame = 0;
    header.dataset.hidden = "false";
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      const fresh = document.getElementById("fresh");
      const bounds = fresh?.getBoundingClientRect();
      const sampleY = header.offsetHeight / 2;
      // Fresh's green backdrop needs light controls when the header returns.
      const onDark = Boolean(bounds?.width &&
        bounds.top < sampleY && bounds.bottom > sampleY);
      const tone = onDark ? "true" : "false";
      if (header.dataset.onDark !== tone) header.dataset.onDark = tone;
      if (y < 10 || delta < -6)
        header.dataset.hidden = "false";
      else if (delta > 6) header.dataset.hidden = "true";
      if (Math.abs(delta) > 6 || y < 10) lastY = y;
    };
    update();
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Keyboard navigation can reveal its own controls without involving panels.
    const onFocus = () => {
      cancelAnimationFrame(frame);
      update();
      header.dataset.hidden = "false";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    header.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      header.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(frame);
    };
  }, [ref, pathname]);
}
