"use client";

import { useEffect, type RefObject } from "react";
import { gazeMatrices, type GazeState } from "@/lib/motion/gaze";

const directions = [
  ["UpLeft", "Up", "UpRight"],
  ["Left", "Center", "Right"],
  ["DownLeft", "Down", "DownRight"],
] as const;

export function useEyeTracking(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const area = ref.current;
    if (!area) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const parts = Array.from(
      area.querySelectorAll<SVGGElement>("[data-gaze-part]"),
    );
    const listeners = new AbortController();
    let current: GazeState = "Rest";
    let frame = 0,
      x = 0,
      y = 0;

    const show = (state: GazeState) => {
      if (current === state) return;
      current = state;
      area.dataset.gaze = state;
      parts.forEach((part, i) => {
        part.style.transform = `matrix(${gazeMatrices[state][i].join(",")})`;
      });
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      show("Rest");
    };
    area.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse" || motion.matches || !pointer.matches)
          return;
        x = event.clientX;
        y = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const bounds = area.getBoundingClientRect();
          const localX = ((x - bounds.left) / bounds.width) * 1520.8;
          const localY = ((y - bounds.top) / bounds.height) * 1235;
          // Hit-region boundaries are taken from the original Figma Gaze stage.
          const col = localX < 702.5278 ? 0 : localX > 845.8611 ? 2 : 1;
          const row = localY < 688.7952 ? 0 : localY > 788.7952 ? 2 : 1;
          show(directions[row][col]);
        });
      },
      { passive: true, signal: listeners.signal },
    );
    area.addEventListener("pointerleave", reset, { signal: listeners.signal });
    motion.addEventListener("change", reset, { signal: listeners.signal });
    pointer.addEventListener("change", reset, { signal: listeners.signal });
    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}
