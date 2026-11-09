"use client";

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import {
  RELOAD_SCROLL_READY_EVENT,
  RELOAD_SCROLL_RESET_EVENT,
  resetReloadScroll,
  restoreReloadScrollHistory,
} from "@/lib/motion/reload-scroll";
import {
  isVisualMotionLocked,
  MOTION_HOLD_EVENT,
  MOTION_RELEASE_EVENT,
} from "../transition/route-motion";
import { useNavigationScroll } from "./use-navigation-scroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function SmoothScroll() {
  const instance = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const { activePanel, exitingPanels } = useStorefrontUI();
  const locked = activePanel !== null || exitingPanels.length > 0;
  const lockedRef = useRef(locked);
  useNavigationScroll(instance, locked, pathname);
  useEffect(() => {
    lockedRef.current = locked;
    if (locked || isVisualMotionLocked()) instance.current?.stop();
    else instance.current?.start();
  }, [locked, pathname]);
  useGSAP(() => {
    const resetScroll = () => {
      instance.current?.scrollTo(0, { immediate: true, force: true });
      ScrollTrigger.clearScrollMemory();
    };
    const restoreHistory = () =>
      restoreReloadScrollHistory((mode) => ScrollTrigger.clearScrollMemory(mode));
    const beforeNavigation = () =>
      restoreReloadScrollHistory((mode) => ScrollTrigger.clearScrollMemory(mode), true);
    document.addEventListener(RELOAD_SCROLL_RESET_EVENT, resetScroll);
    document.addEventListener(RELOAD_SCROLL_READY_EVENT, restoreHistory);
    document.addEventListener(MOTION_HOLD_EVENT, beforeNavigation);
    restoreHistory();
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        duration: 1.2,
        autoRaf: false,
        syncTouch: false,
        prevent: (node) => Boolean(node.closest("dialog, [data-lenis-prevent]")),
      });
      instance.current = lenis;
      resetReloadScroll();
      const syncLock = () => {
        if (lockedRef.current || isVisualMotionLocked()) lenis.stop();
        else lenis.start();
      };
      syncLock();
      document.addEventListener(MOTION_HOLD_EVENT, syncLock);
      document.addEventListener(MOTION_RELEASE_EVENT, syncLock);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      lenis.on("scroll", ScrollTrigger.update);
      return () => {
        document.removeEventListener(MOTION_HOLD_EVENT, syncLock);
        document.removeEventListener(MOTION_RELEASE_EVENT, syncLock);
        gsap.ticker.remove(tick);
        instance.current = null;
        lenis.off("scroll", ScrollTrigger.update);
        lenis.destroy();
      };
    });
    return () => {
      media.revert();
      document.removeEventListener(RELOAD_SCROLL_RESET_EVENT, resetScroll);
      document.removeEventListener(RELOAD_SCROLL_READY_EVENT, restoreHistory);
      document.removeEventListener(MOTION_HOLD_EVENT, beforeNavigation);
    };
  }, []);
  return null;
}
