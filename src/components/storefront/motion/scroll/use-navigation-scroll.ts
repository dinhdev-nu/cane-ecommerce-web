"use client";

import { useEffect, useRef, type RefObject } from "react";
import type Lenis from "lenis";
import { normalizeMotionPathname } from "@/lib/motion/transition-config";
import { getReadyDestinationPage } from "../transition/page-readiness";
import type { ScrollDestination } from "../transition/transition-navigation";
import {
  isVisualMotionLocked,
  MOTION_HOLD_EVENT,
  MOTION_RELEASE_EVENT,
} from "../transition/route-motion";
import {
  getActiveScrollTarget,
  NAVIGATION_RESET_EVENT,
  NAVIGATION_SCROLL_EVENT,
  updateScrollHistory,
} from "./navigation-scroll";

/** Own one scroll request, independent of retained route DOM and animation preferences. */
export function useNavigationScroll(
  instance: RefObject<Lenis | null>,
  locked: boolean,
  pathname: string,
) {
  const lockedRef = useRef(locked);
  const sync = useRef<(() => void) | null>(null);
  useEffect(() => {
    lockedRef.current = locked;
    sync.current?.();
  }, [locked, pathname]);

  useEffect(() => {
    const listeners = new AbortController();
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let queued: ScrollDestination | undefined;
    let moving: ScrollDestination | undefined;
    let observer: MutationObserver | undefined;
    let timeout = 0;
    const stopWaiting = () => {
      observer?.disconnect();
      observer = undefined;
      window.clearTimeout(timeout);
      timeout = 0;
    };
    const cancel = () => {
      queued = undefined;
      if (moving && !lockedRef.current && !isVisualMotionLocked()) {
        instance.current?.stop();
        instance.current?.start();
      }
      moving = undefined;
      stopWaiting();
    };
    const activePage = (path: string) =>
      getReadyDestinationPage(path, document.querySelectorAll<HTMLElement>("main[data-page-path]"));
    const drain = () => {
      if (!queued) return;
      if (queued.pathname !== normalizeMotionPathname(window.location.pathname)) {
        cancel();
        return;
      }
      // Both the panel exit and the curtain/intro must release before anchor scrolling.
      if (lockedRef.current || isVisualMotionLocked()) return;
      const page = activePage(queued.pathname);
      if (!page) {
        if (!observer) {
          observer = new MutationObserver(drain);
          observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["data-motion-ready", "style", "hidden"],
          });
          timeout = window.setTimeout(cancel, 2500);
        }
        return;
      }
      const destination = queued;
      const target = getActiveScrollTarget(page, destination.targetId);
      cancel();
      if (!target) return;
      moving = destination;
      const offset = destination.targetId
        ? -(document.querySelector("header")?.offsetHeight ?? 0) - 12
        : 0;
      // Use one absolute position for Lenis and native scrolling. Passing an
      // element to Lenis also applies CSS scroll-margin, doubling this offset.
      const top = destination.targetId
        ? Math.max(0, target.getBoundingClientRect().top + window.scrollY + offset)
        : 0;
      const finish = () => {
        if (moving !== destination) return;
        moving = undefined;
        if (target.id === "main" && target.getClientRects().length)
          target.focus({ preventScroll: true });
      };
      const lenis = instance.current;
      if (lenis && !preference.matches) {
        lenis.start();
        // Focus/native scrolling may have moved the document during a prior tween.
        lenis.scrollTo(lenis.actualScroll, { immediate: true });
        lenis.scrollTo(top, {
          duration: 0.9,
          easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
          onComplete: finish,
        });
      } else {
        window.scrollTo({ top, left: 0, behavior: "instant" });
        finish();
      }
    };
    sync.current = drain;
    document.addEventListener(
      NAVIGATION_SCROLL_EVENT,
      (event) => {
        cancel();
        queued = (event as CustomEvent<ScrollDestination>).detail;
        updateScrollHistory(queued);
        drain();
      },
      { signal: listeners.signal },
    );
    document.addEventListener(
      NAVIGATION_RESET_EVENT,
      (event) => {
        if (!activePage((event as CustomEvent<string>).detail)) return;
        // This is a position reset hidden by the closed curtain, not an anchor tween.
        instance.current?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      },
      { signal: listeners.signal },
    );
    document.addEventListener(MOTION_HOLD_EVENT, cancel, { signal: listeners.signal });
    document.addEventListener(MOTION_RELEASE_EVENT, drain, { signal: listeners.signal });
    window.addEventListener("popstate", cancel, { signal: listeners.signal });
    window.addEventListener("pagehide", cancel, { signal: listeners.signal });
    preference.addEventListener(
      "change",
      () => {
        if (!preference.matches || !moving) return;
        queued = moving;
        moving = undefined;
        instance.current?.stop();
        drain();
      },
      { signal: listeners.signal },
    );
    const manualScroll = () => {
      moving = undefined;
    };
    window.addEventListener("wheel", manualScroll, { passive: true, signal: listeners.signal });
    window.addEventListener("touchstart", manualScroll, {
      passive: true,
      signal: listeners.signal,
    });
    window.addEventListener(
      "keydown",
      (event) => {
        if (
          !moving ||
          !["Home", "End", "PageUp", "PageDown", "ArrowUp", "ArrowDown", " "].includes(event.key)
        )
          return;
        moving = undefined;
        // Let keyboard scrolling take over before its native default action runs.
        if (!lockedRef.current && !isVisualMotionLocked()) {
          instance.current?.stop();
          instance.current?.start();
        }
      },
      { signal: listeners.signal },
    );

    // A fresh deep link waits for the initial intro. History traversal stays browser-owned.
    const navigation = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    if (window.location.hash && navigation?.type !== "back_forward") {
      try {
        queued = {
          pathname: normalizeMotionPathname(window.location.pathname),
          targetId: decodeURIComponent(window.location.hash.slice(1)),
        };
        drain();
      } catch {
        cancel();
      }
    }
    return () => {
      listeners.abort();
      cancel();
      if (sync.current === drain) sync.current = null;
    };
  }, [instance]);
}
