"use client";

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { RELOAD_SCROLL_READY_EVENT, RELOAD_SCROLL_RESET_EVENT, resetReloadScroll, restoreReloadScrollHistory } from "@/lib/motion/reload-scroll";
import { isVisualMotionLocked, MOTION_HOLD_EVENT, MOTION_RELEASE_EVENT } from "../transition/route-motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function scrollToAnchor(lenis: Lenis, target: HTMLElement) {
  lenis.scrollTo(target, {
    duration: 0.9,
    easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
    offset: -(document.querySelector("header")?.offsetHeight ?? 0) - 12,
    onComplete: () => {
      if (target.id === "main") target.focus({ preventScroll: true });
    },
  });
}

export function SmoothScroll() {
  const instance = useRef<Lenis | null>(null);
  const queuedAnchor = useRef<{ target: HTMLElement; pathname: string } | null>(null);
  const pathname = usePathname();
  const { activePanel, exitingPanels } = useStorefrontUI();
  const locked = activePanel !== null || exitingPanels.length > 0;
  const lockedRef = useRef(locked);
  useEffect(() => {
    lockedRef.current = locked;
    if (locked || isVisualMotionLocked()) instance.current?.stop();
    else {
      instance.current?.start();
      const queued = queuedAnchor.current;
      queuedAnchor.current = null;
      const target = queued?.target;
      // Activity can retain connected DOM from the route that just closed.
      if (queued?.pathname === pathname && target?.isConnected && target.getClientRects().length) {
        if (instance.current) scrollToAnchor(instance.current, target);
        else {
          target.scrollIntoView({ behavior: "instant", block: "start" });
          if (target.id === "main") target.focus({ preventScroll: true });
        }
      }
    }
  }, [locked, pathname]);
  useEffect(() => {
    queuedAnchor.current = null;
  }, [pathname]);
  useGSAP(() => {
    const resetScroll = () => {
      instance.current?.scrollTo(0, { immediate: true, force: true });
      ScrollTrigger.clearScrollMemory();
    };
    const restoreHistory = () => restoreReloadScrollHistory(mode => ScrollTrigger.clearScrollMemory(mode));
    const beforeNavigation = () => restoreReloadScrollHistory(mode => ScrollTrigger.clearScrollMemory(mode), true);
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
        prevent: (node) =>
          Boolean(node.closest("dialog, [data-lenis-prevent]")),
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
      const click = (event: MouseEvent) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        const link = (event.target as Element).closest<HTMLAnchorElement>(
          "a[href]",
        );
        if (!link || link.target || link.hasAttribute("download")) return;
        const url = new URL(link.href, location.href);
        if (
          url.origin !== location.origin ||
          url.pathname !== location.pathname ||
          !url.hash
        )
          return;
        let target: HTMLElement | null = null;
        try {
          target = document.getElementById(
            decodeURIComponent(url.hash.slice(1)),
          );
        } catch {
          return;
        }
        if (!target) return;
        event.preventDefault();
        history.pushState(null, "", url.hash);
        if (lockedRef.current) queuedAnchor.current = { target, pathname: url.pathname };
        else scrollToAnchor(lenis, target);
      };
      document.addEventListener("click", click, true);
      return () => {
        document.removeEventListener(MOTION_HOLD_EVENT, syncLock);
        document.removeEventListener(MOTION_RELEASE_EVENT, syncLock);
        document.removeEventListener("click", click, true);
        gsap.ticker.remove(tick);
        lenis.off("scroll", ScrollTrigger.update);
        lenis.destroy();
        instance.current = null;
      };
    });
    return () => {
      media.revert();
      document.removeEventListener(RELOAD_SCROLL_RESET_EVENT, resetScroll);
      document.removeEventListener(RELOAD_SCROLL_READY_EVENT, restoreHistory);
      document.removeEventListener(MOTION_HOLD_EVENT, beforeNavigation);
      queuedAnchor.current = null;
    };
  }, []);
  return null;
}
