"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import {
  hiddenTransitionWave,
  normalizeMotionPathname,
  pageTransitionTiming as timing,
  transitionWavePath,
  type WavePoints,
} from "@/lib/motion/transition-config";
import {
  getTransitionAnchor,
  getTransitionDestination,
  shouldCancelQueuedTransition,
  type TransitionDestination,
} from "./transition-navigation";
import { holdRouteMotion, releaseRouteMotion } from "./route-motion";

gsap.registerPlugin(useGSAP);

type TransitionController = { commit: (pathname: string) => void };
type PendingNavigation = TransitionDestination & { pushed: boolean };

function hasVisiblePage(pathname: string) {
  const marked = Array.from(
    document.querySelectorAll<HTMLElement>("[data-page-path]"),
  ).filter((page) => page.dataset.pagePath === pathname);
  // Activity retains previous route DOM, so only visible content can be ready.
  const candidates = marked.length
    ? marked
    : Array.from(document.querySelectorAll<HTMLElement>("main"));
  return candidates.some((page) =>
    page.getClientRects().length > 0 &&
    (!marked.length || page.dataset.motionReady === "true"),
  );
}

export function usePageTransition(ref: RefObject<HTMLDivElement | null>) {
  const pathname = usePathname();
  const router = useRouter();
  const controller = useRef<TransitionController | null>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const waves = Array.from(
        root.querySelectorAll<SVGPathElement>("[data-transition-wave]"),
      );
      const label = root.querySelector<HTMLElement>("[data-transition-label]");
      if (waves.length !== 3 || !label) return;
      const media = gsap.matchMedia();

      media.add(
        "(prefers-reduced-motion: no-preference)",
        (_context, contextSafe) => {
          if (!contextSafe) return;
          const listeners = new AbortController();
          let timeline: gsap.core.Timeline | null = null;
          let pending: PendingNavigation | null = null;
          let timeout = 0;
          let readyFrame = 0;
          let observer: MutationObserver | null = null;
          let disposed = false;
          let sequence = 0;

          const stopWaiting = () => {
            window.clearTimeout(timeout);
            cancelAnimationFrame(readyFrame);
            observer?.disconnect();
            observer = null;
            readyFrame = 0;
          };

          const reset = contextSafe(() => {
            sequence += 1;
            stopWaiting();
            timeline?.kill();
            timeline = null;
            pending = null;
            waves.forEach((wave) => wave.setAttribute("d", hiddenTransitionWave));
            root.style.visibility = "hidden";
            delete root.dataset.transitionStage;
            gsap.set(label, { autoAlpha: 0, scale: 1, y: 0 });
            releaseRouteMotion();
          });

          const uncover = contextSafe(() => {
            if (disposed || !pending) return;
            stopWaiting();
            timeline?.kill();
            root.dataset.transitionStage = "revealing";
            timeline = gsap.timeline({ onComplete: () => reset() });
            [...waves].reverse().forEach((wave, index) => {
              const points: WavePoints = { left: 101, right: 101, center: 101 };
              const draw = () => wave.setAttribute("d", transitionWavePath(points, "top"));
              draw();
              timeline!
                .to(points, {
                  left: -1,
                  right: -1,
                  duration: timing.revealSides,
                  ease: "power2.inOut",
                }, index * timing.stagger)
                .to(points, {
                  center: -1,
                  duration: timing.revealCenter,
                  ease: "power4.inOut",
                  onUpdate: draw,
                }, index * timing.stagger);
            });
            timeline.to(label, {
              scale: 1.3,
              autoAlpha: 0,
              duration: timing.labelExit,
              ease: "power2.in",
            }, 0);
          });

          const waitForPage = contextSafe(() => {
            if (disposed || !pending) return;
            stopWaiting();
            const expectedPath = pending.pathname;
            const activeSequence = sequence;
            // Two frames allow the new Activity to become visible after commit.
            readyFrame = requestAnimationFrame(() => {
              readyFrame = requestAnimationFrame(() => {
                if (disposed || activeSequence !== sequence || !pending) return;
                if (hasVisiblePage(expectedPath)) uncover();
                else {
                  observer = new MutationObserver(() => {
                    if (hasVisiblePage(expectedPath)) uncover();
                  });
                  observer.observe(document.body, {
                    childList: true,
                    subtree: true,
                    attributes: true,
                    attributeFilter: ["style", "hidden", "data-page-path", "data-motion-ready"],
                  });
                }
              });
            });
            // A route error or loading fallback must never leave a closed curtain.
            timeout = window.setTimeout(uncover, timing.contentTimeout);
          });

          const navigate = contextSafe(() => {
            if (disposed || !pending) return;
            pending.pushed = true;
            root.dataset.transitionStage = "waiting";
            try {
              router.push(pending.href);
              waitForPage();
            } catch {
              reset();
            }
          });

          const cover = contextSafe((destination: TransitionDestination) => {
            reset();
            pending = { ...destination, pushed: false };
            holdRouteMotion(destination.pathname);
            root.style.visibility = "visible";
            root.dataset.transitionStage = "covering";
            timeline = gsap.timeline({ onComplete: () => navigate() });
            waves.forEach((wave, index) => {
              const points: WavePoints = { left: 101, right: 101, center: 101 };
              const draw = () => wave.setAttribute("d", transitionWavePath(points, "bottom"));
              timeline!
                .to(points, {
                  center: -1,
                  duration: timing.coverCenter,
                  ease: "power2.out",
                  onUpdate: draw,
                }, index * timing.stagger)
                .to(points, {
                  left: -1,
                  right: -1,
                  duration: timing.coverSides,
                  ease: "power3.inOut",
                  onUpdate: draw,
                }, index * timing.stagger);
            });
            timeline.fromTo(label,
              { scale: 0.7, autoAlpha: 0, y: 30 },
              { scale: 1, autoAlpha: 1, y: 0, duration: timing.labelEnter, ease: "back.out(2)" },
              timing.coverSides + 2 * timing.stagger - timing.labelExit,
            );
            timeout = window.setTimeout(() => {
              // A throttled renderer must not drop the user's click before push.
              if (pending && !pending.pushed) timeline?.progress(1);
              else uncover();
            }, timing.navigationTimeout);
          });

          const onClick = (event: MouseEvent) => {
            if (pending) {
              // SmoothScroll's earlier capture listener may already own a hash click.
              const cancellationAnchor = getTransitionAnchor(event, { forCancellation: true });
              if (cancellationAnchor && shouldCancelQueuedTransition(
                cancellationAnchor.href,
                window.location.href,
              )) {
                reset();
                return;
              }
            }
            const anchor = getTransitionAnchor(event);
            if (!anchor) return;
            const destination = getTransitionDestination(anchor.href, window.location.href);
            if (!destination) return;
            event.preventDefault();
            // Keep duplicate clicks idempotent; a new destination supersedes the
            // curtain still revealing the previous page.
            if (pending?.href === destination.href) return;
            cover(destination);
          };

          const target: TransitionController = {
            commit: (nextPathname) => {
              if (!pending) return;
              // An older router request may commit while a replacement cover
              // is running. Its commit must not discard the user's new choice.
              if (!pending.pushed) return;
              const nextPath = normalizeMotionPathname(nextPathname);
              if (nextPath === pending.pathname && pending.pushed) waitForPage();
              else reset();
            },
          };
          controller.current = target;
          document.addEventListener("click", onClick, { capture: true, signal: listeners.signal });
          window.addEventListener("popstate", () => reset(), { signal: listeners.signal });
          window.addEventListener("pagehide", () => reset(), { signal: listeners.signal });
          document.addEventListener("visibilitychange", () => {
            if (document.hidden && pending) {
              const unfinished = pending;
              reset();
              if (!unfinished.pushed) router.push(unfinished.href);
            }
          }, { signal: listeners.signal });

          return () => {
            disposed = true;
            listeners.abort();
            const unfinished = pending;
            reset();
            if (controller.current === target) controller.current = null;
            // Preference changes should preserve the navigation that was clicked.
            if (unfinished && !unfinished.pushed &&
              window.matchMedia("(prefers-reduced-motion: reduce)").matches)
              router.push(unfinished.href);
          };
        },
        root,
      );
      return () => media.revert();
    },
    { scope: ref, dependencies: [router], revertOnUpdate: true },
  );

  useLayoutEffect(() => {
    controller.current?.commit(pathname);
  }, [pathname]);
}
