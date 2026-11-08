"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { afterRouteTransition } from "@/components/storefront/motion/transition/route-motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Receives server-rendered cards; only the grid's reveal controller is client-side. */
export function ProductGridMotion({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const grid = root.current;
      if (!grid) return;
      const cards = Array.from(grid.querySelectorAll<HTMLElement>("[data-product-reveal]"));
      // Replay on a new visit, but reveal each card only once while scrolling this visit.
      const revealed = new WeakSet<HTMLElement>();
      // A completed batch tween can restore its hidden baseline during Activity cleanup.
      // These two inline properties belong exclusively to this reveal controller.
      cards.forEach((card) => {
        card.style.removeProperty("opacity");
        card.style.removeProperty("transform");
      });
      const media = gsap.matchMedia();

      media.add(
        "(prefers-reduced-motion: no-preference)",
        (_context, contextSafe) => {
          if (!contextSafe) return;
          const pending = cards.filter((card) => !revealed.has(card));
          if (!pending.length) return;
          gsap.set(pending, { opacity: 0, y: 64 });
          const show = contextSafe((batch: HTMLElement[]) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.1,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "opacity,transform",
              onComplete: () => batch.forEach((card) => revealed.add(card)),
            });
          });

          const start = contextSafe(() =>
            ScrollTrigger.batch(pending, {
              start: "top 85%",
              once: true,
              interval: 0.08,
              batchMax: () =>
                Number.parseInt(
                  getComputedStyle(grid).getPropertyValue("--cane-catalog-columns"),
                  10,
                ) || 1,
              onEnter: (batch) => show(batch),
            }),
          );
          const cancelWait = afterRouteTransition(grid, () => {
            start();
          });

          // Tab navigation must expose the focused control immediately.
          const showFocusedCard = contextSafe((event: FocusEvent) => {
            if (!(event.target instanceof Element)) return;
            const card = event.target.closest<HTMLElement>("[data-product-reveal]");
            if (!card || !grid.contains(card)) return;
            revealed.add(card);
            gsap.killTweensOf(card);
            gsap.set(card, { opacity: 1, y: 0, clearProps: "opacity,transform" });
          });
          const onFocus = (event: FocusEvent) => showFocusedCard(event);
          grid.addEventListener("focusin", onFocus);
          return () => {
            cancelWait();
            grid.removeEventListener("focusin", onFocus);
          };
        },
        root,
      );

      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
