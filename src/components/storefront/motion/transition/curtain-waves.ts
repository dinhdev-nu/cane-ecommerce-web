import type { gsap } from "gsap";
import { transitionWavePath } from "@/lib/motion/transition-config";

/** The longest tween draws the whole path once per frame after the shorter one. */
export function animateCurtain(
  timeline: gsap.core.Timeline,
  waves: SVGPathElement[],
  phase: "cover" | "reveal",
  timing: { sides: number; center: number; stagger: number },
) {
  const covering = phase === "cover";
  const paths = covering ? waves : [...waves].reverse();
  paths.forEach((wave, index) => {
    const points = { left: 101, right: 101, center: 101 };
    const draw = () =>
      wave.setAttribute("d", transitionWavePath(points, covering ? "bottom" : "top"));
    const center = {
      center: -1,
      duration: timing.center,
      ease: covering ? "power2.out" : "power4.inOut",
    };
    const sides = {
      left: -1,
      right: -1,
      duration: timing.sides,
      ease: covering ? "power3.inOut" : "power2.inOut",
    };
    const start = index * timing.stagger;
    draw();
    timeline
      .to(points, covering ? center : sides, start)
      .to(points, { ...(covering ? sides : center), onUpdate: draw }, start);
  });
}
