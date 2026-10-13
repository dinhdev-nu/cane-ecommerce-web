"use client";

import { useRef, type ReactNode } from "react";
import { useJourneyMotion } from "./use-journey-motion";

/** Keeps the section artwork server-rendered while the journey owns its motion. */
export function JourneyMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useJourneyMotion(root);

  return (
    <div id="takeAway" ref={root}>
      {children}
    </div>
  );
}
