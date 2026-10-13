"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { InertiaPlugin } from "gsap/InertiaPlugin";

gsap.registerPlugin(ScrollTrigger, InertiaPlugin);
const entered = new WeakSet<Element>();

/** All moving targets are children of the positioned artwork. */
export function createArtMotion(
  root: HTMLElement,
  contextSafe: (fn: () => void) => () => void,
) {
  const cleanups: (() => void)[] = [];
  const letterBoxes = Array.from(
    root.querySelectorAll<HTMLElement>("[data-motion='letter']"),
  ).filter(
    (element) => element.getClientRects().length && !entered.has(element),
  );
  const letters = letterBoxes.map((element) => element.firstElementChild);
  if (letters.length)
    gsap.from(letters, {
      y: 32,
      scale: 0,
      opacity: 0,
      rotation: (index: number) => [-12, 8, -6, 14][index % 4],
      duration: 0.72,
      stagger: 0.055,
      ease: "back.out(2.35)",
      onComplete: () => letterBoxes.forEach((element) => entered.add(element)),
      scrollTrigger: {
        trigger: root.querySelector("#hero"),
        start: "top 88%",
        once: true,
      },
    });
  root.querySelectorAll<HTMLElement>("[data-motion='badge']").forEach((element) => {
    if (!element.getClientRects().length || entered.has(element)) return;
    const target = element.dataset.motionChild
      ? element.firstElementChild
      : element;
    if (!target) return;
    gsap.from(target, {
      y: 24,
      scale: 0,
      opacity: 0,
      duration: 0.72,
      ease: "back.out(2.35)",
      onComplete: () => { entered.add(element); },
      scrollTrigger: { trigger: element, start: "top 88%", once: true },
    });
  });
  root
    .querySelectorAll<HTMLElement>("[data-motion='hero']")
    .forEach((element) => {
      if (!element.getClientRects().length) return;
      const timeline = gsap.timeline();
      const alreadyEntered = entered.has(element);
      if (!alreadyEntered)
        timeline.from(element, {
          scale: 0.5,
          opacity: 0,
          y: 100,
          rotation: -5,
          duration: 1.5,
          delay: 0.5,
          ease: "back.out(1.5)",
          onComplete: () => {
            entered.add(element);
          },
        });
      timeline.to(
        element,
        { y: -15, duration: 2.5, repeat: -1, yoyo: true, ease: "sine.inOut" },
        alreadyEntered ? 0 : 2,
      );
      const trigger = ScrollTrigger.create({
        trigger: element.closest("section"),
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) =>
          self.isActive && !document.hidden
            ? timeline.resume()
            : timeline.pause(),
      });
      if (!trigger.isActive || document.hidden) timeline.pause();
      const visibility = () =>
        !document.hidden && trigger.isActive
          ? timeline.resume()
          : timeline.pause();
      document.addEventListener("visibilitychange", visibility);
      cleanups.push(() =>
        document.removeEventListener("visibilitychange", visibility),
      );
    });
  root
    .querySelectorAll<HTMLElement>("[data-motion='parallax']")
    .forEach((element, index) => {
      if (!element.getClientRects().length) return;
      const target = element.dataset.motionChild
        ? element.firstElementChild
        : element;
      gsap.fromTo(
        target,
        { y: () => window.innerHeight * 0.06 },
        {
          y: () => -window.innerHeight * [0.07, 0.05, 0.09, 0.06][index % 4],
          ease: "none",
          scrollTrigger: {
            trigger: element.closest("section"),
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        },
      );
    });
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    root
      .querySelectorAll<HTMLElement>("[data-motion='inertia']")
      .forEach((element) => {
        if (!element.getClientRects().length) return;
        const target = element.dataset.motionChild
          ? element.firstElementChild
          : element;
        if (!target) return;
        const baseX = Number(gsap.getProperty(target, "x")) || 0;
        const baseY = Number(gsap.getProperty(target, "y")) || 0;
        const baseRotation = Number(gsap.getProperty(target, "rotation")) || 0;
        let previous: PointerEvent | null = null;
        let velocity = { x: 0, y: 0 };
        const move = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          if (!previous) velocity = { x: 0, y: 0 };
          if (previous) {
            const elapsed = Math.max(16, event.timeStamp - previous.timeStamp);
            velocity = {
              x: gsap.utils.clamp(
                -500,
                500,
                ((event.clientX - previous.clientX) * 1000) / elapsed,
              ),
              y: gsap.utils.clamp(
                -500,
                500,
                ((event.clientY - previous.clientY) * 1000) / elapsed,
              ),
            };
          }
          previous = event;
        };
        const leave = contextSafe(() => {
          if (!previous) return;
          gsap.to(target, {
            inertia: {
              resistance: 140,
              x: { velocity: velocity.x, end: baseX },
              y: { velocity: velocity.y, end: baseY },
              rotation: { velocity: velocity.x * 0.06, end: baseRotation },
            },
            overwrite: true,
          });
          previous = null;
          velocity = { x: 0, y: 0 };
        });
        // Artwork itself is decorative; only its hover surface receives pointer input.
        const previousPointerEvents = element.style.pointerEvents;
        element.style.pointerEvents = "auto";
        element.addEventListener("pointermove", move);
        element.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          element.style.pointerEvents = previousPointerEvents;
          element.removeEventListener("pointermove", move);
          element.removeEventListener("pointerleave", leave);
        });
      });
  }
  return () => cleanups.forEach((cleanup) => cleanup());
}
