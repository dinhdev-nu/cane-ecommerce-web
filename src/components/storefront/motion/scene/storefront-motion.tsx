"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createTextMotion } from "../reveal/text-motion";
import { createArtMotion } from "./art-motion";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { afterRouteTransition, isRouteMotionHeld } from "../transition/route-motion";
import { requestMotionRefresh } from "./refresh-motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function StorefrontMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const page = root.closest<HTMLElement>("[data-page-path]");
      if (page && isRouteMotionHeld(root)) page.dataset.routeMotionPending = "true";
      const media = gsap.matchMedia();
      // A route activation replays entrances; breakpoint changes keep completed reveals.
      // Next Activity can retain the DOM while recreating this effect on return.
      const completedText = new WeakSet<Element>();
      const enteredArt = new WeakSet<Element>();
      let initialized = false;
      media.add(storefrontMotionMedia, (context, contextSafe) => {
        if (!context.conditions?.motion || !contextSafe) {
          if (page) delete page.dataset.routeMotionPending;
          return;
        }
        const safe = (callback: () => void) => contextSafe(callback) as () => void;
        let cleanupText = () => {};
        let cleanupArt = () => {};
        let cancelRefresh = () => {};
        const cancelWait = afterRouteTransition(root, safe(() => {
          cleanupText = createTextMotion(root, safe, completedText);
          cleanupArt = createArtMotion(root, safe, enteredArt);
          if (!initialized) cancelRefresh = requestMotionRefresh();
          initialized = true;
          if (page) delete page.dataset.routeMotionPending;
        }));
        return () => {
          cancelWait();
          cancelRefresh();
          cleanupText();
          cleanupArt();
        };
      });
      root.dataset.motionReady = "true";
      if (page) page.dataset.motionReady = "true";
      return () => {
        media.revert();
        delete root.dataset.motionReady;
        if (page) delete page.dataset.motionReady;
        if (page) delete page.dataset.routeMotionPending;
      };
    },
    { scope: ref },
  );
  return (
    <div ref={ref} data-motion-scope style={{ display: "contents" }}>
      {children}
    </div>
  );
}
