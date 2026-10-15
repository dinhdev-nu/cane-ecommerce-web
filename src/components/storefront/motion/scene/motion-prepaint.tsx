"use client";

import { storefrontPrepaintScript } from "@/lib/motion/prepaint-script";

/** Runs during HTML parsing, before artwork can flash ahead of its entrance. */
export function MotionPrepaint() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: storefrontPrepaintScript,
      }}
    />
  );
}
