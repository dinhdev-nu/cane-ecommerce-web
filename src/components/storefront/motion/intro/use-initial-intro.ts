"use client";

import { type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { completeReloadScroll, resetReloadScroll } from "@/lib/motion/reload-scroll";
import { MOTION_RELEASE_EVENT, releaseRouteMotion } from "../transition/route-motion";
import { lockIntroInteraction } from "./intro-interaction-lock";

gsap.registerPlugin(useGSAP);

export function useInitialIntro(ref: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const root = ref.current;
      const html = document.documentElement;
      if (!root) return;
      resetReloadScroll();
      if (html.dataset.initialIntro !== "pending") {
        completeReloadScroll();
        return;
      }
      let unlock = () => {};
      const release = () => {
        completeReloadScroll();
        unlock();
        delete html.dataset.initialIntro;
        root.style.display = "none";
        releaseRouteMotion();
      };
      // Recheck the preference after the parsing-time gate, before requesting motion data.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        release();
        return;
      }
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", (_context, contextSafe) => {
        if (!contextSafe || html.dataset.initialIntro !== "pending") return;
        let disposed = false;
        let cleanup: (() => void) | undefined;
        // Interaction protection must start before the conditional chunk request.
        unlock = lockIntroInteraction();
        const onRelease = () => {
          if (html.dataset.initialIntro === "pending") return;
          completeReloadScroll();
          // The prepaint watchdog can release while this chunk is still in flight.
          disposed = true;
          cleanup?.();
          unlock();
        };
        document.addEventListener(MOTION_RELEASE_EVENT, onRelease);
        const safe = (callback: () => void) => contextSafe(callback) as () => void;
        // Keep markup/prepaint synchronous; request tracks only for a running intro.
        void import("./initial-intro-controller")
          .then(({ createInitialIntro }) => {
            if (disposed || html.dataset.initialIntro !== "pending") return;
            safe(() => {
              cleanup = createInitialIntro(root, safe, unlock);
            })();
          })
          .catch(() => {
            if (!disposed) release();
          });
        return () => {
          cleanup?.();
          unlock();
          disposed = true;
          document.removeEventListener(MOTION_RELEASE_EVENT, onRelease);
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) release();
        };
      });
      return () => media.revert();
    },
    { scope: ref },
  );
}
