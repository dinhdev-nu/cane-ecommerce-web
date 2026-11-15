import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Read layout offsets only on refresh; popup and pointer transforms must not move the trigger. */
function layoutTop(element: HTMLElement, container: HTMLElement) {
  let top = 0;
  for (let current: HTMLElement | null = element; current && current !== container;) {
    top += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return top;
}

/** Like Crav, destinations follow the viewport independently of the scrubbed flight. */
export function createJourneyReveals(
  container: HTMLElement,
  stops: HTMLElement[],
  compact: boolean,
) {
  stops.forEach((stop, index) => {
    const label = stop.querySelector<HTMLElement>("h3") ?? stop;
    gsap.set(stop, {
      autoAlpha: 0,
      scale: 0.8,
      rotation: index % 2 ? (compact ? 10 : 12) : compact ? -10 : -12,
      ...(compact ? { y: 50 } : {}),
      transformOrigin: "50% 50%",
    });
    const reveal = gsap.timeline({ paused: true }).to(stop, {
      autoAlpha: 1,
      scale: compact ? 1 : 1.08,
      rotation: compact ? 0 : index % 2 ? -3 : 3,
      ...(compact ? { y: 0 } : {}),
      duration: 0.45,
      ease: "back.out(2.2)",
    });
    if (!compact) reveal.to(stop, { scale: 1, rotation: 0, duration: 0.2, ease: "power2.out" });

    ScrollTrigger.create({
      trigger: container,
      start: () => {
        // Give the same popup time more headroom on short, landscape screens.
        const line = compact ? (window.innerHeight < 480 ? "65%" : "50%") : "55%";
        return `${layoutTop(label, container)} ${line}`;
      },
      end: "bottom top",
      onEnter: (self) => {
        // Preserve the popup curve at normal speed; fast scrolling leaves less
        // viewport travel for its entrance, especially on short screens.
        const speed = Math.abs(self.getVelocity()) / window.innerHeight;
        const minimum = compact && window.innerHeight < 480 ? 1.6 : 1;
        reveal.timeScale(Math.max(minimum, Math.min(3, speed))).play();
      },
      onLeaveBack: () => {
        reveal.timeScale(compact ? 1.6 : 2.3).reverse();
      },
      // Deep links, route reuse and resize should show the correct state immediately.
      onRefresh: (self) => {
        reveal.progress(self.scroll() >= self.start ? 1 : 0).pause();
      },
    });
  });
}
