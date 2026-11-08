"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { storefrontMotionMedia } from "@/lib/motion/media";
import styles from "./site-footer.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const revealedFooterLinks = new WeakSet<HTMLAnchorElement>();

/** Server-rendered footer art remains the reduced-motion and no-JavaScript view. */
export function SiteFooterMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const footer = root.current;
      if (!footer) return;
      const media = gsap.matchMedia();
      media.add(
        {
          wide: storefrontMotionMedia.wide,
          compact: storefrontMotionMedia.compact,
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          if (context.conditions?.reduce) return;
          const compact = Boolean(context.conditions?.compact);
          const layout = footer.querySelector<HTMLElement>(
            compact ? "[data-footer-compact]" : "#footer-wide-art",
          );
          if (!layout) return;
          const flightArea = compact
            ? layout.querySelector<HTMLElement>("#footer-compact-art")
            : layout;
          if (!flightArea) return;
          // Flight distance follows the artwork, so tall phones do not amplify the jump.
          let flightWidth = flightArea.clientWidth;
          let flightHeight = flightArea.clientHeight;
          const flightResize = new ResizeObserver(([entry]) => {
            flightWidth = entry.contentRect.width;
            flightHeight = entry.contentRect.height;
          });
          flightResize.observe(flightArea);
          const removeFocusListeners: (() => void)[] = [];
          layout.querySelectorAll<HTMLAnchorElement>("[data-footer-nav] a").forEach((link) => {
            const label = link.querySelector<HTMLElement>(":scope > span");
            if (!label || revealedFooterLinks.has(link)) return;
            if (link === document.activeElement) {
              revealedFooterLinks.add(link);
              return;
            }
            // Keep the two rolling copies intact and move their single shared wrapper.
            const entrance = gsap.fromTo(
              label,
              { yPercent: 100, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 1.4,
                ease: "power4.out",
                onComplete: () => {
                  revealedFooterLinks.add(link);
                },
                scrollTrigger: { trigger: link, start: "top 95%", once: true },
              },
            );
            const revealOnFocus = () => {
              entrance.progress(1).pause();
              entrance.scrollTrigger?.kill(false);
            };
            link.addEventListener("focus", revealOnFocus);
            removeFocusListeners.push(() => link.removeEventListener("focus", revealOnFocus));
          });

          layout.querySelectorAll<HTMLElement>("[data-footer-underline]").forEach((line) => {
            gsap.fromTo(
              line,
              { scaleX: 0, transformOrigin: compact ? "50% 50%" : "0% 50%" },
              {
                scaleX: 1,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: { trigger: line, start: "top 92%", once: true },
              },
            );
          });

          // Desktop sizing has its own inner layer; flight transforms keep the outer matrix intact.
          const ingredients = [...layout.querySelectorAll<HTMLElement>(".footer-flight")]
            .map((layer) =>
              layer.hasAttribute("data-footer-flight-motion")
                ? layer
                : layer.querySelector<HTMLElement>("img"),
            )
            .filter((image): image is HTMLElement => Boolean(image));
          const loops = ingredients.map((image, index) => {
            const upDuration = compact ? 0.85 + index * 0.06 : 1.05 + index * 0.08;
            const downDuration = upDuration * (compact ? 1.15 : 1.35);
            const duration = upDuration + downDuration;
            const rest = () => flightHeight * (compact ? 0.035 : 0.08);
            gsap.set(image, { willChange: "transform, opacity", transformOrigin: "50% 50%" });
            return gsap
              .timeline({
                paused: true,
                repeat: -1,
                repeatRefresh: true,
                repeatDelay: 0.2 + index * 0.16,
                delay: index * (compact ? 0.4 : 0.55),
              })
              .fromTo(
                image,
                { y: rest, x: 0, rotation: 0, autoAlpha: 0, scale: 0.9 },
                {
                  y: () =>
                    -flightHeight * gsap.utils.random(compact ? 0.11 : 0.18, compact ? 0.18 : 0.28),
                  duration: upDuration,
                  ease: "power2.out",
                },
                0,
              )
              .to(image, { y: rest, duration: downDuration, ease: "power2.in" }, upDuration)
              .to(
                image,
                {
                  x: () =>
                    flightWidth *
                    gsap.utils.random(compact ? -0.025 : -0.07, compact ? 0.025 : 0.07),
                  duration,
                  ease: "sine.inOut",
                },
                0,
              )
              .to(
                image,
                {
                  rotation: () => gsap.utils.random(compact ? -180 : -420, compact ? 180 : 420),
                  duration,
                  ease: "none",
                },
                0,
              )
              .to(image, { autoAlpha: 1, scale: 1, duration: 0.18, ease: "power1.out" }, 0)
              .to(image, { autoAlpha: 0, duration: 0.25, ease: "power1.in" }, duration - 0.25);
          });

          const bounds = layout.getBoundingClientRect();
          let inView = bounds.bottom > 0 && bounds.top < window.innerHeight;
          const syncVisibility = () => {
            const active = inView && !document.hidden;
            loops.forEach((loop) => loop.paused(!active));
          };
          const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            syncVisibility();
          });
          observer.observe(layout);
          document.addEventListener("visibilitychange", syncVisibility);
          syncVisibility();

          return () => {
            flightResize.disconnect();
            observer.disconnect();
            document.removeEventListener("visibilitychange", syncVisibility);
            removeFocusListeners.forEach((remove) => remove());
          };
        },
        root,
      );
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <footer id="contact" ref={root} className={styles.footer}>
      <StorefrontMotion>{children}</StorefrontMotion>
    </footer>
  );
}
