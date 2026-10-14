"use client";

import type { RefObject } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { storefrontMotionMedia } from "@/lib/motion/media";

gsap.registerPlugin(useGSAP);
const PIXELS_PER_SECOND = 36;
const SCROLL_SETTLE_MS = 200;

/** A continuous loop; resizing preserves the current position in the product set. */
export function useAutoplayRail(
  railRef: RefObject<HTMLDivElement | null>,
  groupRef: RefObject<HTMLDivElement | null>,
  trackRef: RefObject<HTMLDivElement | null>,
) {
  useGSAP(
    (_, contextSafe) => {
      const rail = railRef.current;
      const group = groupRef.current;
      const track = trackRef.current;
      if (!rail || !group || !track || !contextSafe) return;
      const media = gsap.matchMedia();
      media.add(storefrontMotionMedia.motion, (_, safe) => {
        if (!safe) return;
        let tween: gsap.core.Tween | null = null;
        let period = 0;
        let visible = false;
        let focused = rail.contains(document.activeElement);
        let pointerId: number | null = null;
        let settling = false;
        let settleTimer: number | null = null;
        let compositing = false;
        const position = { x: 0 };
        const setX = gsap.quickSetter(track, "x", "px");
        const previousWillChange = track.style.willChange;
        const pauseToNative = () => {
          tween?.pause();
          if (!compositing) return;
          const offset = (position.x + rail.scrollLeft) % period;
          compositing = false;
          setX(0);
          rail.scrollLeft = offset;
          track.style.willChange = previousWillChange;
        };

        const updatePlayback = () => {
          if (!tween) return;
          if (
            visible &&
            !focused &&
            pointerId === null &&
            !settling &&
            !document.hidden
          ) {
            // Transfer native input to one compositor transform when autoplay resumes.
            if (!compositing) {
              const offset = rail.scrollLeft % period;
              rail.scrollLeft = 0;
              compositing = true;
              track.style.willChange = "transform";
              tween.totalTime(
                offset / PIXELS_PER_SECOND,
                true,
              );
              setX(-position.x);
            }
            tween.resume();
          } else pauseToNative();
        };
        const waitForScroll = () => {
          settling = true;
          if (settleTimer !== null) window.clearTimeout(settleTimer);
          settleTimer = window.setTimeout(() => {
            settleTimer = null;
            settling = false;
            updatePlayback();
          }, SCROLL_SETTLE_MS);
          updatePlayback();
        };
        const pointerDown = (event: PointerEvent) => {
          if (event.pointerType !== "touch" && event.pointerType !== "pen")
            return;
          pointerId = event.pointerId;
          updatePlayback();
        };
        const pointerEnd = (event: PointerEvent) => {
          if (event.pointerId !== pointerId) return;
          pointerId = null;
          waitForScroll();
        };
        const wheel = (event: WheelEvent) => {
          if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey)
            waitForScroll();
        };
        const scroll = () => {
          // Extend the pause through native touch/trackpad momentum.
          if (settling && pointerId === null) waitForScroll();
        };
        const measure = safe(() => {
          const width = group.offsetWidth;
          if (!width || width === period) return;
          pauseToNative();
          const previousWidth = period || width;
          const progress = (rail.scrollLeft % previousWidth) / previousWidth;
          tween?.kill();
          period = width;
          position.x = 0;
          tween = gsap.to(position, {
            x: period,
            duration: period / PIXELS_PER_SECOND,
            ease: "none",
            repeat: -1,
            paused: true,
            onUpdate: () => {
              if (compositing) setX(-position.x);
            },
          });
          tween.totalTime(progress * tween.duration(), true);
          rail.scrollLeft = progress * period;
          updatePlayback();
        });
        const focusIn = () => {
          focused = true;
          updatePlayback();
        };
        const focusOut = (event: FocusEvent) => {
          focused =
            event.relatedTarget instanceof Node &&
            rail.contains(event.relatedTarget);
          updatePlayback();
        };
        measure();
        const resize = new ResizeObserver(() => measure());
        const intersection = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          updatePlayback();
        });
        resize.observe(group);
        intersection.observe(rail);
        rail.addEventListener("focusin", focusIn);
        rail.addEventListener("focusout", focusOut);
        rail.addEventListener("pointerdown", pointerDown, { passive: true });
        rail.addEventListener("wheel", wheel, { passive: true });
        rail.addEventListener("scroll", scroll, { passive: true });
        window.addEventListener("pointerup", pointerEnd);
        window.addEventListener("pointercancel", pointerEnd);
        document.addEventListener("visibilitychange", updatePlayback);
        return () => {
          resize.disconnect();
          intersection.disconnect();
          rail.removeEventListener("focusin", focusIn);
          rail.removeEventListener("focusout", focusOut);
          rail.removeEventListener("pointerdown", pointerDown);
          rail.removeEventListener("wheel", wheel);
          rail.removeEventListener("scroll", scroll);
          window.removeEventListener("pointerup", pointerEnd);
          window.removeEventListener("pointercancel", pointerEnd);
          document.removeEventListener("visibilitychange", updatePlayback);
          if (settleTimer !== null) window.clearTimeout(settleTimer);
          pauseToNative();
          tween?.kill();
        };
      });
      return () => media.revert();
    },
    { scope: railRef },
  );
}
