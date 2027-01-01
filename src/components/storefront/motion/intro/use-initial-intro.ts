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
      const release = () => {
        if (html.dataset.initialIntro !== "pending") return;
        completeReloadScroll();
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
        const unlock = lockIntroInteraction();
        const dispose = () => {
          if (disposed) return;
          disposed = true;
          document.removeEventListener(MOTION_RELEASE_EVENT, onRelease);
          cleanup?.();
          unlock();
        };
        const finish = () => {
          if (disposed) return;
          dispose();
          release();
        };
        // The prepaint watchdog can release while this chunk is still in flight.
        const onRelease = () => {
          if (html.dataset.initialIntro === "pending") return;
          completeReloadScroll();
          dispose();
        };
        document.addEventListener(MOTION_RELEASE_EVENT, onRelease);
        const safe = (callback: () => void) => contextSafe(callback) as () => void;
        // Keep markup/prepaint synchronous; request tracks only for a running intro.
        void import("./initial-intro-controller")
          .then(({ createInitialIntro }) => {
            if (disposed || html.dataset.initialIntro !== "pending") return;
            safe(() => {
              cleanup = createInitialIntro(root, safe, finish);
            })();
          })
          .catch(finish);
        return () => {
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
          else dispose();
        };
      });
      return () => media.revert();
    },
    { scope: ref },
  );
}
