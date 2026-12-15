"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storefrontMotionMedia } from "@/lib/motion/media";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function PureGoodnessMotion({
  children,
  label,
  className,
}: {
  children: ReactNode;
  label: string;
  className: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const media = gsap.matchMedia();

      media.add(storefrontMotionMedia.motion, () => {
        section.querySelectorAll<HTMLElement>("[data-pure-parallax]").forEach((layer) => {
          const factor = Number(layer.dataset.pureParallax);
          if (!Number.isFinite(factor) || factor <= 0) return;

          gsap.fromTo(
            layer,
            { y: 0 },
            {
              y: () => -(section.offsetHeight + window.innerHeight) * factor,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        });
      });

      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <section id="pure" aria-label={label} ref={root} className={className}>
      {children}
    </section>
  );
}
