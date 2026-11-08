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
import { getReadyDestinationPage } from "./page-readiness";
import { getPageCriticalImages } from "../scene/page-images";
import { rememberDocumentTransition } from "@/lib/motion/document-transition";

gsap.registerPlugin(useGSAP);

type TransitionController = { commit: (pathname: string) => void };
type PendingNavigation = TransitionDestination & { pushed: boolean };

function isDestinationPageReady(pathname: string, allowPendingImages = false) {
  const page = getReadyDestinationPage(
    pathname,
    document.querySelectorAll<HTMLElement>("[data-page-path]"),
  );
  return Boolean(
    page && (allowPendingImages || getPageCriticalImages(page).every((image) => image.complete)),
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
      const waves = Array.from(root.querySelectorAll<SVGPathElement>("[data-transition-wave]"));
      const label = root.querySelector<HTMLElement>("[data-transition-label]");
      if (waves.length !== 3 || !label) return;
      const media = gsap.matchMedia();
      if (
        document.documentElement.dataset.storefrontHandoff &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        delete document.documentElement.dataset.storefrontHandoff;
        releaseRouteMotion();
      }

      media.add(
        "(prefers-reduced-motion: no-preference)",
        (context, contextSafe) => {
          if (!contextSafe) return;
          const labelStyle = label.getAttribute("style");
          const listeners = new AbortController();
          let timeline: gsap.core.Timeline | null = null;
          let pending: PendingNavigation | null = null;
          let timeout = 0;
          let navigationTimeout = 0;
          let readyFrame = 0;
          let observer: MutationObserver | null = null;
          let imageReadyCheck: (() => void) | null = null;
          let disposed = false;
          let sequence = 0;

          const stopWaiting = () => {
            window.clearTimeout(timeout);
            cancelAnimationFrame(readyFrame);
            observer?.disconnect();
            observer = null;
            if (imageReadyCheck) {
              document.removeEventListener("load", imageReadyCheck, true);
              document.removeEventListener("error", imageReadyCheck, true);
              imageReadyCheck = null;
            }
            readyFrame = 0;
          };

          // This provider survives navigation. Own only the current transition;
          // recording every completed timeline retains its targets and callbacks.
          // Dispatch releases outside that context too: route activations own
          // their effects and must not become children of the curtain's history.
          const reset = contextSafe((options?: { preserveHandoff: boolean }) =>
            context.ignore(() => {
              sequence += 1;
              stopWaiting();
              window.clearTimeout(navigationTimeout);
              timeline?.kill();
              timeline = null;
              pending = null;
              waves.forEach((wave) => wave.setAttribute("d", hiddenTransitionWave));
              if (options?.preserveHandoff) root.style.removeProperty("visibility");
              else root.style.visibility = "hidden";
              delete root.dataset.transitionStage;
              gsap.set(label, { autoAlpha: 0, scale: 1, y: 0 });
              if (!options?.preserveHandoff) {
                delete document.documentElement.dataset.storefrontHandoff;
                releaseRouteMotion();
              }
            }),
          );

          const uncover = contextSafe(() =>
            context.ignore(() => {
              if (disposed || !pending || root.dataset.transitionStage === "revealing") return;
              stopWaiting();
              window.clearTimeout(navigationTimeout);
              timeline?.kill();
              root.dataset.transitionStage = "revealing";
              timeline = gsap.timeline({ onComplete: () => reset() });
              [...waves].reverse().forEach((wave, index) => {
                const points: WavePoints = { left: 101, right: 101, center: 101 };
                const draw = () => wave.setAttribute("d", transitionWavePath(points, "top"));
                draw();
                timeline!
                  .to(
                    points,
                    {
                      left: -1,
                      right: -1,
                      duration: timing.revealSides,
                      ease: "power2.inOut",
                    },
                    index * timing.stagger,
                  )
                  .to(
                    points,
                    {
                      center: -1,
                      duration: timing.revealCenter,
                      ease: "power4.inOut",
                      onUpdate: draw,
                    },
                    index * timing.stagger,
                  );
              });
              timeline.to(
                label,
                {
                  scale: 1.3,
                  autoAlpha: 0,
                  duration: timing.labelExit,
                  ease: "power2.in",
                },
                0,
              );
            }),
          );

          const waitForPage = contextSafe(() => {
            if (disposed || !pending) return;
            stopWaiting();
            const expectedPath = pending.pathname;
            const activeSequence = sequence;
            let allowPendingImages = false;
            const check = () => {
              if (
                !disposed &&
                activeSequence === sequence &&
                pending &&
                isDestinationPageReady(expectedPath, allowPendingImages)
              )
                uncover();
            };
            // Two frames allow the new Activity to become visible after commit.
            readyFrame = requestAnimationFrame(() => {
              readyFrame = requestAnimationFrame(() => {
                if (disposed || activeSequence !== sequence || !pending) return;
                if (isDestinationPageReady(expectedPath)) uncover();
                else {
                  observer = new MutationObserver(check);
                  observer.observe(document.body, {
                    childList: true,
                    subtree: true,
                    attributes: true,
                    attributeFilter: ["style", "hidden", "data-page-path", "data-motion-ready"],
                  });
                  imageReadyCheck = check;
                  document.addEventListener("load", check, true);
                  document.addEventListener("error", check, true);
                  check();
                }
              });
            });
            // Bound artwork waiting, never route waiting: an old main is not a fallback.
            timeout = window.setTimeout(() => {
              allowPendingImages = true;
              check();
            }, timing.contentTimeout);
          });

          const navigate = contextSafe(() =>
            context.ignore(() => {
              if (disposed || !pending) return;
              pending.pushed = true;
              root.dataset.transitionStage = "waiting";
              window.clearTimeout(navigationTimeout);
              if (document.querySelector("main[data-storefront-not-found]")) {
                // Next's global 404 is a separate root document. Continue the same
                // curtain across that boundary instead of running a second intro.
                rememberDocumentTransition(pending.pathname);
                window.location.assign(pending.href);
                return;
              }
              // Recover a stalled client router with a document navigation behind
              // the closed curtain instead of uncovering the outgoing page.
              navigationTimeout = window.setTimeout(() => {
                if (pending) window.location.assign(pending.href);
              }, timing.navigationTimeout);
              try {
                router.push(pending.href);
              } catch {
                reset();
              }
            }),
          );

          const cover = contextSafe((destination: TransitionDestination) =>
            context.ignore(() => {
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
                  .to(
                    points,
                    {
                      center: -1,
                      duration: timing.coverCenter,
                      ease: "power2.out",
                      onUpdate: draw,
                    },
                    index * timing.stagger,
                  )
                  .to(
                    points,
                    {
                      left: -1,
                      right: -1,
                      duration: timing.coverSides,
                      ease: "power3.inOut",
                      onUpdate: draw,
                    },
                    index * timing.stagger,
                  );
              });
              timeline.fromTo(
                label,
                { scale: 0.7, autoAlpha: 0, y: 30 },
                { scale: 1, autoAlpha: 1, y: 0, duration: timing.labelEnter, ease: "back.out(2)" },
                timing.coverSides + 2 * timing.stagger - timing.labelExit,
              );
              navigationTimeout = window.setTimeout(() => {
                // A throttled renderer must not drop the user's click before push.
                if (pending && !pending.pushed) timeline?.progress(1);
              }, timing.navigationTimeout);
            }),
          );

          const onClick = (event: MouseEvent) => {
            if (pending) {
              // SmoothScroll's earlier capture listener may already own a hash click.
              const cancellationAnchor = getTransitionAnchor(event, { forCancellation: true });
              if (
                cancellationAnchor &&
                shouldCancelQueuedTransition(cancellationAnchor.href, window.location.href)
              ) {
                reset();
                return;
              }
            }
            const anchor = getTransitionAnchor(event);
            if (!anchor) return;
            const destination = getTransitionDestination(
              anchor.href,
              window.location.href,
              Boolean(document.querySelector("main[data-storefront-not-found]")),
            );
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
          const handoff = document.documentElement.dataset.storefrontHandoff;
          if (handoff === normalizeMotionPathname(pathname)) {
            pending = {
              href: window.location.pathname + window.location.search,
              pathname: handoff,
              pushed: true,
            };
            waves.forEach((wave) =>
              wave.setAttribute(
                "d",
                transitionWavePath({ left: -1, right: -1, center: -1 }, "bottom"),
              ),
            );
            gsap.set(label, { autoAlpha: 1, scale: 1, y: 0 });
            root.style.visibility = "visible";
            root.dataset.transitionStage = "waiting";
            navigationTimeout = window.setTimeout(() => reset(), timing.navigationTimeout);
            waitForPage();
          }
          document.addEventListener("click", onClick, { capture: true, signal: listeners.signal });
          window.addEventListener("popstate", () => reset(), { signal: listeners.signal });
          window.addEventListener("pagehide", () => reset(), { signal: listeners.signal });
          document.addEventListener(
            "visibilitychange",
            () => {
              if (document.hidden && pending && !pending.pushed) timeline?.progress(1);
            },
            { signal: listeners.signal },
          );

          return () => {
            disposed = true;
            listeners.abort();
            const unfinished = pending;
            // React may replay this effect before the destination is ready.
            // Keep the document handoff and entrance lock until reveal completes;
            // the next setup can resume it without flashing the page underneath.
            reset({
              preserveHandoff: Boolean(
                unfinished?.pushed &&
                document.documentElement.dataset.storefrontHandoff === unfinished.pathname &&
                !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
              ),
            });
            if (labelStyle === null) label.removeAttribute("style");
            else label.setAttribute("style", labelStyle);
            if (controller.current === target) controller.current = null;
            // Preference changes should preserve the navigation that was clicked.
            if (
              unfinished &&
              !unfinished.pushed &&
              window.matchMedia("(prefers-reduced-motion: reduce)").matches
            )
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
