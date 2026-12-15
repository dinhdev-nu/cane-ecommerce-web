"use client";

import { storefrontPathname } from "@/lib/storefront-locale";
import { type RefObject } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { isStorefrontMotionPath } from "@/lib/motion/transition-config";

gsap.registerPlugin(useGSAP);

type Point = { x: number; y: number };
const pointCount = 8;
const knots = [1, 3, 5, 7] as const;
const segmentLength = 8;
const hiddenTargets =
  "[data-cursor-hide], a, button, input, textarea, select, [role='button'], [contenteditable='true'], dialog";

function ropePath(points: Point[]) {
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length - 1; index += 1) {
    const point = points[index];
    const next = points[index + 1];
    path += ` Q ${point.x} ${point.y} ${(point.x + next.x) / 2} ${(point.y + next.y) / 2}`;
  }
  const tail = points[points.length - 1];
  return `${path} L ${tail.x} ${tail.y}`;
}

export function useIngredientCursor(ref: RefObject<HTMLDivElement | null>) {
  const pathname = usePathname();

  useGSAP(
    () => {
      const root = ref.current;
      if (
        !root ||
        storefrontPathname(pathname) === storefrontRoutes.privacy ||
        !isStorefrontMotionPath(pathname)
      )
        return;
      const rope = root.querySelector<SVGPathElement>("[data-cursor-rope]");
      const tokens = Array.from(root.querySelectorAll<HTMLElement>("[data-cursor-token]"));
      if (!rope || tokens.length !== knots.length) return;
      const media = gsap.matchMedia();

      media.add(
        "(min-width: 48rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const listeners = new AbortController();
          const points = Array.from({ length: pointCount }, () => ({ x: 0, y: 0 }));
          const length = { value: segmentLength };
          const target = { x: 0, y: 0 };
          let initialized = false;
          let frame = 0;
          let idleTimer = 0;
          let visible = false;
          let disposed = false;
          // Reuse these controllers for the whole media-query lifetime.
          const fading = gsap.fromTo(
            root,
            { autoAlpha: 0 },
            {
              autoAlpha: 1,
              duration: 0.6,
              ease: "power3.inOut",
              paused: true,
            },
          );
          const collapsing = gsap.fromTo(
            length,
            { value: segmentLength },
            {
              value: 0,
              duration: 0.5,
              ease: "expo.out",
              paused: true,
            },
          );
          const followers = points.map((point, index) => {
            const options = {
              duration: index === 0 ? 0.05 : 0.12 + index * 0.01,
              ease: index === 0 ? "power2.out" : "power3.out",
            };
            return {
              x: gsap.quickTo(point, "x", options),
              y: gsap.quickTo(point, "y", options),
            };
          });
          const setters = tokens.map((token) => ({
            x: gsap.quickSetter(token, "x", "px"),
            y: gsap.quickSetter(token, "y", "px"),
            rotation: gsap.quickSetter(token, "rotation", "deg"),
          }));
          gsap.set(tokens, { xPercent: -50, yPercent: -50 });

          const stop = () => {
            cancelAnimationFrame(frame);
            frame = 0;
            followers.forEach((follow) => {
              follow.x.tween.pause();
              follow.y.tween.pause();
            });
          };

          const draw = () => {
            frame = 0;
            if (disposed || document.hidden || !visible) return;
            for (let index = 1; index < pointCount; index += 1) {
              const previous = points[index - 1];
              const point = points[index];
              const dx = previous.x - point.x;
              const dy = previous.y - point.y;
              const distance = Math.hypot(dx, dy);
              if (distance > length.value + 0.01) {
                const ratio = length.value / distance;
                followers[index].x(previous.x - dx * ratio);
                followers[index].y(previous.y - dy * ratio);
              }
            }
            rope.setAttribute("d", ropePath(points));
            knots.forEach((knot, index) => {
              const point = points[knot];
              const previous = points[knot - 1];
              setters[index].x(point.x);
              setters[index].y(point.y);
              setters[index].rotation(
                (Math.atan2(point.y - previous.y, point.x - previous.x) * 180) / Math.PI,
              );
            });
            const settled =
              length.value < 0.05 &&
              points.every(
                (point) => Math.abs(point.x - target.x) + Math.abs(point.y - target.y) < 0.15,
              );
            if (settled) stop();
            else frame = requestAnimationFrame(draw);
          };

          const start = () => {
            if (!frame && !document.hidden && visible) frame = requestAnimationFrame(draw);
          };

          const show = (nextVisible: boolean) => {
            if (visible === nextVisible) return;
            visible = nextVisible;
            if (nextVisible) {
              fading.play();
              start();
            } else {
              fading.reverse();
              stop();
            }
          };

          const onMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse" || document.hidden || disposed) return;
            target.x = event.clientX;
            target.y = event.clientY;
            const hit = event.target instanceof Element ? event.target : null;
            if (hit?.closest(hiddenTargets)) {
              show(false);
              window.clearTimeout(idleTimer);
              collapsing.pause();
              return;
            }
            if (!initialized || !visible) {
              points.forEach((point, index) => {
                point.x = target.x;
                point.y = target.y;
                followers[index].x(target.x, target.x);
                followers[index].y(target.y, target.y);
              });
              initialized = true;
            }
            followers[0].x(target.x);
            followers[0].y(target.y);
            show(true);
            collapsing.pause(0);
            window.clearTimeout(idleTimer);
            idleTimer = window.setTimeout(() => {
              if (disposed || !visible || document.hidden) return;
              collapsing.restart();
              start();
            }, 80);
            start();
          };

          const hide = () => {
            show(false);
            window.clearTimeout(idleTimer);
            collapsing.pause();
          };
          const onVisibility = () => {
            if (!document.hidden) return;
            hide();
            fading.pause(0);
          };
          window.addEventListener("pointermove", (event) => onMove(event), {
            passive: true,
            signal: listeners.signal,
          });
          document.documentElement.addEventListener("pointerleave", hide, {
            signal: listeners.signal,
          });
          window.addEventListener("blur", hide, { signal: listeners.signal });
          document.addEventListener("visibilitychange", onVisibility, { signal: listeners.signal });

          return () => {
            disposed = true;
            listeners.abort();
            window.clearTimeout(idleTimer);
            stop();
            fading.kill();
            collapsing.kill();
            followers.forEach((follow) => {
              follow.x.tween.kill();
              follow.y.tween.kill();
            });
            rope.removeAttribute("d");
          };
        },
        root,
      );
      return () => media.revert();
    },
    { scope: ref, dependencies: [pathname], revertOnUpdate: true },
  );
}
