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
import { createEntrancePlayback } from "@/lib/motion/entrance-playback";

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
        delete root.dataset.motionReady;
        if (!context.conditions?.motion || !contextSafe) {
          if (page) delete page.dataset.routeMotionPending;
          root.dataset.motionReady = "true";
          return;
        }
        const safe = (callback: () => void) => contextSafe(callback) as () => void;
        let cleanupText = () => {};
        let cleanupArt = () => {};
        let cancelRefresh = () => {};
        let disposed = false;
        let prepared = false;
        const playback = createEntrancePlayback();
        const prepare = safe(() => {
          if (disposed || prepared) return;
          prepared = true;
          cleanupText = createTextMotion(root, safe, completedText, playback.run);
          cleanupArt = createArtMotion(root, safe, enteredArt, playback.run);
          // Static content is visible behind the curtain; only entrance targets
          // stay gated until their initial poses have been prepared.
          root.dataset.motionReady = "true";
          if (!initialized) cancelRefresh = requestMotionRefresh();
          initialized = true;
        });
        // Fonts determine SplitText's authored line breaks. Build controllers while
        // the curtain is holding the page, without advancing an entrance playhead.
        if (isRouteMotionHeld(root)) void document.fonts.ready.then(prepare);
        const cancelWait = afterRouteTransition(
          root,
          safe(() => {
            prepare();
            playback.release();
            if (page) delete page.dataset.routeMotionPending;
          }),
          "reveal",
        );
        return () => {
          disposed = true;
          playback.cancel();
          cancelWait();
          cancelRefresh();
          cleanupText();
          cleanupArt();
          delete root.dataset.motionReady;
        };
      });
      // Route readiness stays independent of paused entrance preparation.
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
