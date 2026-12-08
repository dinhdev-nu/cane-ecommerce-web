"use client";

import { useEffect, type RefObject } from "react";

/** Panels preserve visibility; scrolling and direct navigation focus control it. */
export function useHeaderReveal(ref: RefObject<HTMLElement | null>, pathname: string) {
  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let lastY = Math.max(0, window.scrollY);
    let frame = 0;
    const darkSectionSelector = `main[data-page-path="${CSS.escape(pathname)}"] [data-header-tone="light"]`;
    header.dataset.hidden = "false";
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      const darkSection = document.querySelector(darkSectionSelector);
      const bounds = darkSection?.getBoundingClientRect();
      const sampleY = header.offsetHeight / 2;
      // The active route's green section needs light controls.
      const onDark = Boolean(bounds?.width && bounds.top < sampleY && bounds.bottom > sampleY);
      const tone = onDark ? "true" : "false";
      if (header.dataset.onDark !== tone) header.dataset.onDark = tone;
      if (y < 10 || delta < -6) header.dataset.hidden = "false";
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
    // Intro may lock this header only after its own client boundary hydrates.
    header.dataset.motionReady = "true";
    return () => {
      delete header.dataset.motionReady;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      header.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(frame);
    };
  }, [ref, pathname]);
}
