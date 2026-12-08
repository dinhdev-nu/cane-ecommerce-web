"use client";

import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { storefrontMotionMedia } from "@/lib/motion/media";
import {
  closestJourneyProgress,
  journeyFlightProgress,
  type JourneyLandmark,
} from "./journey-flight";
import { createJourneyReveals } from "./journey-reveals";

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin, InertiaPlugin);
const FLIGHT_SCRUB = 0.7;
const DESKTOP_FLIGHT_SCRUB = 0.55;

/** Resize can change this scene without crossing a media query (tablet rotation, fonts). */
function observeJourneySize(element: HTMLElement, flight: gsap.core.Tween) {
  let frame = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => flight.scrollTrigger?.refresh());
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}

/** Flight, destination reveals and city inertia share the section's media context. */
export function useJourneyMotion(ref: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const media = gsap.matchMedia();

      media.add(
        {
          wide: storefrontMotionMedia.wide,
          compact: storefrontMotionMedia.compact,
          finePointer: "(hover: hover) and (pointer: fine)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context, contextSafe) => {
          if (context.conditions?.reduce || !contextSafe) return;
          const removeListeners: (() => void)[] = [];

          if (context.conditions?.wide) {
            const desktop = root.querySelector<HTMLElement>("#travel-desktop");
            const route = desktop?.querySelector<SVGPathElement>("[data-journey-route]");
            const plane = desktop?.querySelector<HTMLElement>(".journey-plane");
            if (!desktop || !route || !plane) return;

            const stops = [...desktop.querySelectorAll<HTMLElement>("[data-journey-stop]")];
            const rawPath = MotionPathPlugin.cacheRawPathMeasurements(
              MotionPathPlugin.getRawPath(route.getAttribute("d") ?? ""),
            );
            const pointAt = (progress: number) =>
              MotionPathPlugin.getPositionOnPath(rawPath, progress);
            const start = pointAt(0);
            const end = pointAt(1);
            let previous = 0;
            const arrivals = stops.map((stop) => {
              const anchor = {
                x: Number(stop.dataset.journeyAnchorX),
                y: Number(stop.dataset.journeyAnchorY),
              };
              const progress = closestJourneyProgress(pointAt, anchor, previous);
              previous = progress;
              return { position: anchor.y, progress };
            });
            const landmarks: JourneyLandmark[] = [
              { position: start.y, progress: 0 },
              ...arrivals,
              { position: Math.max(end.y, arrivals.at(-1)?.position ?? end.y), progress: 1 },
            ];
            const mapProgress = (progress: number) => journeyFlightProgress(landmarks, progress);
            const designScale = () =>
              desktop.getBoundingClientRect().width / route.ownerSVGElement!.viewBox.baseVal.width;
            createJourneyReveals(desktop, stops, false);

            gsap.set(plane, {
              left: 0,
              top: 0,
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              skewX: 0,
              xPercent: -50,
              yPercent: -50,
              transformOrigin: "50% 50%",
              willChange: "transform",
              autoAlpha: 1,
            });
            const setX = gsap.quickSetter(plane, "x", "px");
            const setY = gsap.quickSetter(plane, "y", "px");
            const setRotation = gsap.quickSetter(plane, "rotation", "deg");
            const setOpacity = gsap.quickSetter(plane, "opacity");
            let scale = designScale();
            let scaleY =
              desktop.getBoundingClientRect().height /
              route.ownerSVGElement!.viewBox.baseVal.height;
            const playhead = { progress: 0 };
            // Only the last part inside Can Tho dissolves, so transparent island edges
            // cannot leave a wing or tail sticking out at the final destination.
            const landingLength = 100 / MotionPathPlugin.getLength(rawPath);
            const renderFlight = (progress: number) => {
              const position = mapProgress(progress);
              const point = MotionPathPlugin.getPositionOnPath(rawPath, position, true);
              setX(point.x * scale);
              setY(point.y * scaleY);
              if ("angle" in point) setRotation(point.angle - 90);
              setOpacity(gsap.utils.clamp(0, 1, (1 - position) / landingLength));
            };
            // The path shares the artboard's viewBox. Sampling needs no DOM matrix
            // alignment, especially when a breakpoint has just hidden the old SVG.
            renderFlight(0);
            const flight = gsap.fromTo(
              playhead,
              { progress: 0 },
              {
                progress: 1,
                ease: "none",
                onUpdate: () => renderFlight(playhead.progress),
                scrollTrigger: {
                  trigger: desktop,
                  start: () => `${landmarks[0].position * designScale()} center`,
                  end: () => `${landmarks[landmarks.length - 1].position * designScale()} center`,
                  scrub: DESKTOP_FLIGHT_SCRUB,
                  onRefreshInit: () => {
                    scale = designScale();
                    scaleY =
                      desktop.getBoundingClientRect().height /
                      route.ownerSVGElement!.viewBox.baseVal.height;
                  },
                  onRefresh: (self) => {
                    playhead.progress = self.progress;
                    renderFlight(self.progress);
                  },
                },
              },
            );
            removeListeners.push(observeJourneySize(desktop, flight));

            if (context.conditions.finePointer) {
              const targets = desktop.querySelectorAll<HTMLElement>(
                "[data-journey-group], [data-journey-label]",
              );
              targets.forEach((target) => {
                const label = target.hasAttribute("data-journey-label");
                let previousX = 0;
                let previousY = 0;
                let previousTime = 0;
                let velocityX = 0;
                let velocityY = 0;
                let throwTween: gsap.core.Tween | undefined;
                // Capture the resting pose once; short hover tweens have an explicit owner.
                gsap.set(target, { x: 0, y: 0, rotation: 0 });
                const enter = (event: PointerEvent) => {
                  if (event.pointerType !== "mouse") return;
                  previousX = event.clientX;
                  previousY = event.clientY;
                  previousTime = event.timeStamp;
                  velocityX = velocityY = 0;
                };
                const move = (event: PointerEvent) => {
                  if (event.pointerType !== "mouse") return;
                  const elapsed = Math.max(1, event.timeStamp - previousTime);
                  velocityX = gsap.utils.clamp(
                    -2100,
                    2100,
                    ((event.clientX - previousX) * 1000) / elapsed,
                  );
                  velocityY = gsap.utils.clamp(
                    -2100,
                    2100,
                    ((event.clientY - previousY) * 1000) / elapsed,
                  );
                  previousX = event.clientX;
                  previousY = event.clientY;
                  previousTime = event.timeStamp;
                };
                const throwTarget = contextSafe(() => {
                  // Do not retain the history of every hover in Context.data.
                  context.ignore(() => {
                    throwTween?.kill();
                    throwTween = gsap.to(target, {
                      inertia: {
                        x: { velocity: velocityX * (label ? 0.42 : 0.5), end: 0 },
                        y: { velocity: velocityY * (label ? 0.42 : 0.5), end: 0 },
                        rotation: { velocity: velocityX * (label ? 0.025 : 0.033), end: 0 },
                        resistance: label ? 170 : 140,
                        duration: { min: 0.4, max: 1.2 },
                      },
                      overwrite: "auto",
                    });
                  });
                });
                const leave = (event: PointerEvent) => {
                  if (event.pointerType !== "mouse") return;
                  if (event.timeStamp - previousTime > 100) velocityX = velocityY = 0;
                  throwTarget();
                };
                target.addEventListener("pointerenter", enter);
                target.addEventListener("pointermove", move);
                target.addEventListener("pointerleave", leave);
                removeListeners.push(() => {
                  throwTween?.kill();
                  target.removeEventListener("pointerenter", enter);
                  target.removeEventListener("pointermove", move);
                  target.removeEventListener("pointerleave", leave);
                });
              });
            }
          } else {
            const mobile = root.querySelector<HTMLElement>("#travel-mobile");
            const journey = mobile?.querySelector<HTMLElement>("[data-mobile-journey]");
            const route = journey?.querySelector<SVGPathElement>("[data-mobile-journey-route]");
            if (!mobile || !journey || !route) return;

            const stops = [...mobile.querySelectorAll<HTMLElement>("[data-mobile-journey-stop]")];
            createJourneyReveals(mobile, stops, true);
            const routeSVG = route.ownerSVGElement!;
            let routeX = 0;
            let routeTop = 0;
            let routeHeight = 0;
            const measureRoute = () => {
              const routeBounds = routeSVG.getBoundingClientRect();
              const bounds = journey.getBoundingClientRect();
              routeX = routeBounds.left - bounds.left + routeBounds.width / 2;
              routeTop = routeBounds.top - bounds.top;
              routeHeight = routeBounds.height;
            };
            measureRoute();
            const planes = [...journey.querySelectorAll<HTMLElement>("[data-mobile-flight]")];
            gsap.set(planes, {
              left: 0,
              top: 0,
              x: 0,
              y: 0,
              rotation: 0,
              xPercent: -50,
              yPercent: -50,
              opacity: 0,
              visibility: "visible",
              willChange: "transform, opacity",
            });
            const setters = planes.map((plane) => ({
              x: gsap.quickSetter(plane, "x", "px"),
              y: gsap.quickSetter(plane, "y", "px"),
              alpha: gsap.quickSetter(plane, "opacity"),
            }));
            const playhead = { progress: 0 };
            const renderFlight = () => {
              setters.forEach((set, index) => {
                const progress = gsap.utils.clamp(0, 1, playhead.progress * planes.length - index);
                set.x(routeX);
                set.y(routeTop + (routeHeight * (index + progress)) / planes.length);
                set.alpha(Math.min(1, progress / 0.08, (1 - progress) / 0.08));
              });
            };
            renderFlight();
            const flight = gsap.to(playhead, {
              progress: 1,
              ease: "none",
              onUpdate: renderFlight,
              scrollTrigger: {
                trigger: journey,
                start: () => `${routeTop} center`,
                end: () => `${routeTop + routeHeight} center`,
                scrub: FLIGHT_SCRUB,
                invalidateOnRefresh: true,
                onRefreshInit: measureRoute,
                onRefresh: (self) => {
                  playhead.progress = self.progress;
                  renderFlight();
                },
              },
            });
            removeListeners.push(observeJourneySize(journey, flight));
          }

          return () => removeListeners.forEach((remove) => remove());
        },
        ref,
      );
      return () => media.revert();
    },
    { scope: ref },
  );
}
