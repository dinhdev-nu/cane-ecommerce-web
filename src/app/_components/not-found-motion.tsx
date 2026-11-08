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

  useGSAP(
    () => {
      const page = root.current;
      if (!page) return;
      const media = gsap.matchMedia();
      media.add(
        { ...storefrontMotionMedia, mobile: "(max-width: 48rem)" },
        (context, contextSafe) => {
          // Keep the authored artwork visible in reduced motion and without JavaScript.
          if (!context.conditions?.motion || !contextSafe) return;
          const mobile = Boolean(context.conditions.mobile);
          const images = [...page.querySelectorAll<HTMLElement>("[data-not-found-flight]")];
          const random = gsap.utils.random;
          const rest = mobile ? "8vh" : "18vh";
          const active = new Set<gsap.core.Animation>();
          let disposed = false;
          let inView = true;
          const canPlay = () => !document.hidden && inView;

          // The context owns the initial pose; only four live throws/waits are retained.
          // Completed cycles stay out of its history so an open 404 cannot accumulate them.
          gsap.set(images, {
            xPercent: -50,
            y: rest,
            rotation: 0,
            autoAlpha: 0,
            scale: 0.9,
            transformOrigin: "50% 50%",
            willChange: "transform, opacity",
          });
          const launch = contextSafe((image: HTMLElement) =>
            context.ignore(() => {
              if (disposed) return;
              // CRAV samples the whole flight again, including its timing, every throw.
              const apex = mobile ? random(16, 26) : random(40, 70);
              const direction = random([-1, 1]);
              const start = -(mobile ? random(1, 3) : random(2, 7)) * direction;
              const end = (mobile ? random(5, 10) : random(8, 18)) * direction;
              const up = mobile ? random(0.65, 0.9) : random(0.85, 1.2);
              const down = up * (mobile ? random(1.05, 1.18) : random(1.12, 1.45));
              const duration = up + down;
              const spin = (mobile ? random(80, 180) : random(220, 520)) * random([-1, 1]);
              const repeatDelay = mobile ? random(0.1, 0.35) : random(0.2, 0.8);
              gsap.set(image, { y: rest, x: `${start}vw`, rotation: 0, autoAlpha: 0, scale: 0.9 });
              const flight = gsap.timeline({
                paused: !canPlay(),
                defaults: { overwrite: "auto" },
                onComplete: () => {
                  active.delete(flight);
                  queue(image, repeatDelay);
                },
              });
              active.add(flight);
              flight
                .to(image, { autoAlpha: 1, scale: 1, duration: 0.16, ease: "power1.out" }, 0)
                .to(image, { y: `${-apex}vh`, duration: up, ease: "power2.out" }, 0)
                .to(image, { y: rest, duration: down, ease: "power2.in" }, up)
                .to(image, { x: `${end}vw`, duration, ease: "sine.inOut" }, 0)
                .to(image, { rotation: spin, duration, ease: "none" }, 0)
                .to(image, { autoAlpha: 0, duration: 0.22, ease: "power1.in" }, duration - 0.22);
            }),
          ) as (image: HTMLElement) => void;
          const queue = (image: HTMLElement, delay: number) =>
            context.ignore(() => {
              if (disposed) return;
              const wait = gsap.delayedCall(delay, () => {
                active.delete(wait);
                launch(image);
              });
              active.add(wait);
              wait.paused(!canPlay());
            });
          images.forEach((image, index) =>
            queue(image, index * (mobile ? 0.28 : 0.42) + random(0, 0.25)),
          );
          page.dataset.flightReady = "true";
          const sync = () => active.forEach((animation) => animation.paused(!canPlay()));
          const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            sync();
          });
          observer.observe(page);
          document.addEventListener("visibilitychange", sync);
          sync();
          return () => {
            disposed = true;
            active.forEach((animation) => animation.kill());
            active.clear();
            observer.disconnect();
            document.removeEventListener("visibilitychange", sync);
            delete page.dataset.flightReady;
          };
        },
        page,
      );
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <main
      ref={root}
      id="main"
      data-page-path={pathname}
      data-storefront-not-found
      tabIndex={-1}
      className={styles.main}
    >
      <StorefrontMotion>{children}</StorefrontMotion>
    </main>
  );
}
