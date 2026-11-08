"use client";

import { useEffect } from "react";
import { useScrollLock } from "./use-scroll-lock";

/** Keep shell close controls usable while the page underneath is inert. */
export function useOverlayBackground(open: boolean, lockShellControls = false) {
  useScrollLock(open);
  useEffect(() => {
    if (!open) return;
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(
        `main, footer, [data-overlay-background]${lockShellControls ? ", [data-overlay-control]" : ""}`,
      ),
    );
    const original = elements.map((element) => element.inert);
    elements.forEach((element) => {
      element.inert = true;
    });
    return () =>
      elements.forEach((element, index) => {
        element.inert = original[index];
      });
  }, [open, lockShellControls]);
}
