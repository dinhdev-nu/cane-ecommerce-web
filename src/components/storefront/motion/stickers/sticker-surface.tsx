"use client";

import { useId, useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { afterRouteTransition } from "../transition/route-motion";
import styles from "./sticker-surface.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Two decorative faces; the enclosing link remains the single focus target. */
export function StickerSurface({
  children,
  scrollReveal = true,
}: {
  children: ReactNode;
  scrollReveal?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId().replace(/:/g, "");
  useGSAP(
    () => {
      const element = ref.current;
      if (!element) return;
      const media = gsap.matchMedia();
      media.add(
        {
          motion: storefrontMotionMedia.motion,
          fine: storefrontMotionMedia.fine,
          wide: storefrontMotionMedia.wide,
          compact: storefrontMotionMedia.compact,
        },
        (context) => {
          if (!context.conditions?.motion || !element.getClientRects().length) return;
          if (scrollReveal)
            gsap.fromTo(
              element,
              { "--peel-amount": 1 },
              {
                "--peel-amount": 0,
                ease: "none",
                scrollTrigger: {
                  trigger: element,
                  start: "top 90%",
                  end: "center 65%",
                  scrub: 1,
                },
              },
            );
          if (!context.conditions?.fine) return;
          const front = element.querySelector<HTMLElement>("[data-sticker-front]");
          const light = element.querySelector<SVGFEPointLightElement>("fePointLight");
          const trigger = element.parentElement;
          if (!front || !light || !trigger) return;
          const previousFilter = front.style.filter;
          const previousX = light.getAttribute("x") ?? "80";
          const previousY = light.getAttribute("y") ?? "40";
          // WebKit can repaint offscreen SVG lighting on every frame of the curtain.
          // Warm it just before the sticker enters view and remove it when it leaves.
          const visibility = new IntersectionObserver(
            ([entry]) => {
              front.style.filter = entry.isIntersecting ? `url(#${id})` : previousFilter;
            },
            { rootMargin: "64px 0px" },
          );
          const cancelWait = afterRouteTransition(
            element,
            () => visibility.observe(element),
            "reveal",
          );
          const move = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            const bounds = element.getBoundingClientRect();
            // Reuse the light node rather than retaining a GSAP tween for each event.
            light.setAttribute("x", String(event.clientX - bounds.left));
            light.setAttribute("y", String(event.clientY - bounds.top));
          };
          trigger.addEventListener("pointermove", move);
          return () => {
            cancelWait();
            visibility.disconnect();
            front.style.filter = previousFilter;
            light.setAttribute("x", previousX);
            light.setAttribute("y", previousY);
            trigger.removeEventListener("pointermove", move);
          };
        },
        ref,
      );
      return () => media.revert();
    },
    { scope: ref, dependencies: [scrollReveal], revertOnUpdate: true },
  );
  return (
    <span ref={ref} className={styles.surface} aria-hidden="true">
      <svg className={styles.filters}>
        <defs>
          <filter id={id} x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1" result="bump" />
            <feSpecularLighting
              in="bump"
              surfaceScale="2"
              specularConstant=".15"
              specularExponent="18"
              lightingColor="white"
              result="light"
            >
              <fePointLight x="80" y="40" z="100" />
            </feSpecularLighting>
            <feComposite in="light" in2="SourceAlpha" operator="in" result="shine" />
            <feBlend in="SourceGraphic" in2="shine" mode="screen" />
          </filter>
        </defs>
      </svg>
      <span className={styles.front} data-sticker-front>
        {children}
      </span>
      <span className={styles.flap}>{children}</span>
    </span>
  );
}
