"use client";

import { useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { storefrontMotionMedia } from "@/lib/motion/media";
import styles from "./storefront-not-found.module.css";

gsap.registerPlugin(useGSAP);

/** CRAV's 404 throws decor from the viewport floor; text uses Cane's shared reveal. */
export function NotFoundMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useGSAP(() => {
    const page = root.current;
    if (!page) return;
    const media = gsap.matchMedia();
    media.add(storefrontMotionMedia, (context) => {
      // Keep the authored artwork visible in reduced motion and without JavaScript.
      if (!context.conditions?.motion) return;
      const compact = Boolean(context.conditions.compact);
      const images = [...page.querySelectorAll<HTMLElement>("[data-not-found-flight]")];
      let width = page.clientWidth;
      let height = page.clientHeight;
      const resize = new ResizeObserver(([entry]) => {
        width = entry.borderBoxSize[0]?.inlineSize ?? page.clientWidth;
        height = entry.borderBoxSize[0]?.blockSize ?? page.clientHeight;
      });
      resize.observe(page);
      const random = gsap.utils.random;
      const rest = () => height * (compact ? 0.08 : 0.18);
      const loops = images.map((image, index) => {
        const up = compact ? random(0.65, 0.9) : random(0.85, 1.2);
        const down = up * (compact ? random(1.05, 1.18) : random(1.12, 1.45));
        const duration = up + down;
        let direction = 1;
        gsap.set(image, {
          xPercent: -50,
          y: rest,
          rotation: 0,
          autoAlpha: 0,
          scale: 0.9,
          transformOrigin: "50% 50%",
          willChange: "transform, opacity",
        });
        return gsap.timeline({
          paused: true,
          repeat: -1,
          repeatRefresh: true,
          repeatDelay: compact ? random(0.1, 0.35) : random(0.2, 0.8),
          delay: index * (compact ? 0.28 : 0.42) + random(0, 0.25),
        })
          .set(image, {
            y: rest,
            x: () => {
              direction = random([-1, 1]);
              return -width * (compact ? random(0.01, 0.03) : random(0.02, 0.07)) * direction;
            },
            rotation: 0,
            autoAlpha: 0,
            scale: 0.9,
          }, 0)
          .to(image, { autoAlpha: 1, scale: 1, duration: 0.16, ease: "power1.out" }, 0)
          .to(image, {
            y: () => -height * (compact ? random(0.16, 0.26) : random(0.4, 0.7)),
            duration: up,
            ease: "power2.out",
          }, 0)
          .to(image, { y: rest, duration: down, ease: "power2.in" }, up)
          .to(image, {
            x: () => width * (compact ? random(0.05, 0.1) : random(0.08, 0.18)) * direction,
            duration,
            ease: "sine.inOut",
          }, 0)
          .to(image, {
            rotation: () => (compact ? random(80, 180) : random(220, 520)) * random([-1, 1]),
            duration,
            ease: "none",
          }, 0)
          .to(image, { autoAlpha: 0, duration: 0.22, ease: "power1.in" }, duration - 0.22);
      });
      page.dataset.flightReady = "true";
      let inView = true;
      const sync = () => loops.forEach(loop => loop.paused(document.hidden || !inView));
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        sync();
      });
      observer.observe(page);
      document.addEventListener("visibilitychange", sync);
      sync();
      return () => {
        resize.disconnect();
        observer.disconnect();
        document.removeEventListener("visibilitychange", sync);
        delete page.dataset.flightReady;
      };
    }, page);
    return () => media.revert();
  }, { scope: root });

  return (
    <main ref={root} id="main" data-page-path={pathname} data-storefront-not-found tabIndex={-1} className={styles.main}>
      <StorefrontMotion>{children}</StorefrontMotion>
    </main>
  );
}
