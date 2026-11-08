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

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin, InertiaPlugin);
const ARRIVAL_EPSILON = 0.000001;
// Slightly less catch-up lag; destination reveals still follow the rendered plane.
const FLIGHT_SCRUB = 0.7;
const DESKTOP_FLIGHT_SCRUB = 0.55;

function mobileAnchorTop(element: HTMLElement, journey: HTMLElement) {
  let top = element.offsetHeight / 2;
  let current: HTMLElement | null = element;
  while (current && current !== journey) {
    top += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return top;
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
            const rawPath = MotionPathPlugin.getRawPath(route);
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
              desktop.clientWidth / route.ownerSVGElement!.viewBox.baseVal.width;
            const visible = stops.map(() => false);
            const reveals = stops.map((stop, index) => {
              gsap.set(stop, {
                autoAlpha: 0,
                scale: 0.8,
                rotation: index % 2 ? 12 : -12,
                transformOrigin: "50% 50%",
              });
              return gsap
                .timeline({ paused: true })
                .to(stop, {
                  autoAlpha: 1,
                  scale: 1.08,
                  rotation: index % 2 ? -3 : 3,
                  duration: 0.45,
                  ease: "back.out(2.2)",
                })
                .to(stop, { scale: 1, rotation: 0, duration: 0.2, ease: "power2.out" });
            });
            const updateStops = (progress: number, immediate = false) => {
              stops.forEach((_, index) => {
                const next = progress + ARRIVAL_EPSILON >= arrivals[index].progress;
                if (immediate) reveals[index].progress(next ? 1 : 0).pause();
                else if (next !== visible[index]) {
                  reveals[index].timeScale(next ? 1 : 2.3);
                  if (next) reveals[index].play();
                  else reveals[index].reverse();
                }
                visible[index] = next;
              });
            };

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
            });
            const setX = gsap.quickSetter(plane, "x", "px");
            const setY = gsap.quickSetter(plane, "y", "px");
            const setRotation = gsap.quickSetter(plane, "rotation", "deg");
            let scale = designScale();
            const playhead = { progress: 0 };
            const renderFlight = (progress: number, immediate = false) => {
              const position = mapProgress(progress);
              const point = MotionPathPlugin.getPositionOnPath(rawPath, position, true);
              setX(point.x * scale);
              setY(point.y * scale);
              if ("angle" in point) setRotation(point.angle - 90);
              updateStops(position, immediate);
            };
            // The path shares the artboard's viewBox. Sampling needs no DOM matrix
            // alignment, especially when a breakpoint has just hidden the old SVG.
            renderFlight(0, true);
            gsap.fromTo(
              playhead,
              { progress: 0 },
              {
                progress: 1,
                ease: "none",
                // Numeric scrub updates the tween after scroll events have stopped.
                // Reveal from that rendered progress so pictures never lead the plane.
                onUpdate: () => renderFlight(playhead.progress),
                scrollTrigger: {
                  trigger: desktop,
                  start: () => `${landmarks[0].position * designScale()} center`,
                  end: () => `${landmarks[landmarks.length - 1].position * designScale()} center`,
                  scrub: DESKTOP_FLIGHT_SCRUB,
                  onRefreshInit: () => {
                    scale = designScale();
                  },
                  onRefresh: () => renderFlight(playhead.progress, true),
                },
              },
            );

            if (context.conditions.finePointer) {
              const targets = desktop.querySelectorAll<HTMLElement>(
                "[data-journey-group], [data-journey-label]",
              );
              targets.forEach((target) => {
                const label = target.hasAttribute("data-journey-label");
                let previousX = 0;
                let previousY = 0;
                let velocityX = 0;
                let velocityY = 0;
                const enter = (event: PointerEvent) => {
                  if (event.pointerType !== "mouse") return;
                  previousX = event.clientX;
                  previousY = event.clientY;
                  velocityX = velocityY = 0;
                };
                const move = (event: PointerEvent) => {
                  if (event.pointerType !== "mouse") return;
                  // Bound a single pointer jump without changing the reference's throw feel.
                  velocityX = gsap.utils.clamp(-35, 35, event.clientX - previousX);
                  velocityY = gsap.utils.clamp(-35, 35, event.clientY - previousY);
                  previousX = event.clientX;
                  previousY = event.clientY;
                };
                const throwTarget = contextSafe(() => {
                  gsap.to(target, {
                    inertia: {
                      x: { velocity: velocityX * (label ? 25 : 30), end: 0 },
                      y: { velocity: velocityY * (label ? 25 : 30), end: 0 },
                      rotation: { velocity: velocityX * (label ? 1.5 : 2), end: 0 },
                      resistance: label ? 170 : 140,
                      duration: { min: 0.4, max: 1.2 },
                    },
                    overwrite: "auto",
                  });
                });
                const leave = (event: PointerEvent) => {
                  if (event.pointerType === "mouse") throwTarget();
                };
                target.addEventListener("pointerenter", enter);
                target.addEventListener("pointermove", move);
                target.addEventListener("pointerleave", leave);
                removeListeners.push(() => {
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
            let arrivals: number[] = [];
            const visible = stops.map(() => false);
            const reveals = stops.map((stop, index) => {
              gsap.set(stop, { autoAlpha: 0, y: 50, scale: 0.8, rotation: index % 2 ? 10 : -10 });
              return gsap.to(stop, {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                rotation: 0,
                duration: 0.45,
                ease: "back.out(2.2)",
                paused: true,
              });
            });
            const routeSVG = route.ownerSVGElement!;
            let routeTop = 0;
            let routeHeight = 0;
            const measureArrivals = () => {
              const routeBounds = routeSVG.getBoundingClientRect();
              routeTop = routeBounds.top - journey.getBoundingClientRect().top;
              routeHeight = routeBounds.height;
              arrivals = stops.map((stop) => {
                const anchor =
                  stop.querySelector<HTMLElement>("[data-mobile-journey-anchor]") ?? stop;
                return gsap.utils.clamp(
                  0,
                  1,
                  (mobileAnchorTop(anchor, journey) - routeTop) / routeHeight,
                );
              });
            };
            const updateStops = (progress: number, immediate = false) => {
              stops.forEach((_, index) => {
                const next = progress + ARRIVAL_EPSILON >= arrivals[index];
                if (immediate) reveals[index].progress(next ? 1 : 0).pause();
                else if (next !== visible[index]) {
                  reveals[index].timeScale(next ? 1 : 1.6);
                  if (next) reveals[index].play();
                  else reveals[index].reverse();
                }
                visible[index] = next;
              });
            };
            measureArrivals();
            const planes = [...journey.querySelectorAll<HTMLElement>("[data-mobile-flight]")];
            gsap.set(planes, {
              left: "50%",
              rotation: 0,
              xPercent: -50,
              yPercent: -50,
              autoAlpha: 0,
              willChange: "transform, opacity",
            });
            const flight = gsap.timeline({
              onUpdate(this: gsap.core.Timeline) {
                updateStops(this.progress());
              },
              scrollTrigger: {
                trigger: journey,
                start: () => `${routeTop} center`,
                end: () => `${routeTop + routeHeight} center`,
                scrub: FLIGHT_SCRUB,
                invalidateOnRefresh: true,
                onRefreshInit: measureArrivals,
                onRefresh: (self) => updateStops(self.animation?.progress() ?? self.progress, true),
              },
            });
            planes.forEach((plane, index) => {
              // Compact uses a straight vertical path; interpolate its measured
              // height without MotionPath's SVG matrix probes on each refresh.
              flight
                .fromTo(
                  plane,
                  { y: () => routeTop + (routeHeight * index) / planes.length },
                  {
                    y: () => routeTop + (routeHeight * (index + 1)) / planes.length,
                    duration: 1,
                    ease: "none",
                    immediateRender: false,
                  },
                  index,
                )
                .to(plane, { autoAlpha: 1, duration: 0.08, ease: "power1.out" }, index)
                .to(plane, { autoAlpha: 0, duration: 0.08, ease: "power1.in" }, index + 0.92);
            });
            // The timeline's ScrollTrigger was created before its flight segments.
            flight.scrollTrigger?.refresh();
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
