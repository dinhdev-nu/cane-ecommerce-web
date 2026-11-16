"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { InertiaPlugin } from "gsap/InertiaPlugin";

gsap.registerPlugin(ScrollTrigger, InertiaPlugin);

/** All moving targets are children of the positioned artwork. */
export function createArtMotion(
  root: HTMLElement,
  contextSafe: (fn: () => void) => () => void,
  entered: WeakSet<Element>,
  activate: (callback: () => void) => void,
) {
  const cleanups: (() => void)[] = [];
  // Snapshot visibility before tween/trigger setup starts writing styles.
  const allTargets = [...root.querySelectorAll<HTMLElement>("[data-motion]")];
  const visible = allTargets.filter((element) => element.getClientRects().length);
  const targets = (motion: string) =>
    visible.filter((element) => element.dataset.motion === motion);
  const motionChild = (element: HTMLElement) =>
    element.firstElementChild?.tagName === "PICTURE"
      ? element.querySelector("img")
      : element.firstElementChild;
  const letterBoxes = targets("letter").filter((element) => !entered.has(element));
  const letters = letterBoxes.map(motionChild);
  if (letters.length) {
    const entrance = gsap.from(letters, {
      paused: true,
      immediateRender: true,
      lazy: false,
      y: 32,
      scale: 0,
      opacity: 0,
      rotation: (index: number) => [-12, 8, -6, 14][index % 4],
      duration: 0.72,
      stagger: 0.055,
      ease: "back.out(2.35)",
      onComplete: () =>
        letterBoxes.forEach((element) => {
          entered.add(element);
          delete element.dataset.entranceActive;
        }),
    });
    ScrollTrigger.create({
      trigger: root.querySelector("#hero"),
      start: "top 88%",
      once: true,
      onEnter: () =>
        activate(() => {
          letterBoxes.forEach((element) => {
            element.dataset.entranceActive = "true";
          });
          entrance.play();
        }),
    });
  }
  targets("badge").forEach((element) => {
    if (entered.has(element)) return;
    const target = element.dataset.motionChild ? motionChild(element) : element;
    if (!target) return;
    const entrance = gsap.from(target, {
      paused: true,
      immediateRender: true,
      lazy: false,
      y: 24,
      scale: 0,
      opacity: 0,
      duration: 0.72,
      ease: "back.out(2.35)",
      onComplete: () => {
        entered.add(element);
        delete element.dataset.entranceActive;
      },
    });
    ScrollTrigger.create({
      trigger: element,
      start: "top 88%",
      once: true,
      onEnter: () =>
        activate(() => {
          element.dataset.entranceActive = "true";
          entrance.play();
        }),
    });
  });
  targets("hero").forEach((element) => {
    const timeline = gsap.timeline({ paused: true });
    const alreadyEntered = entered.has(element);
    if (!alreadyEntered)
      timeline.from(element, {
        immediateRender: true,
        lazy: false,
        scale: 0.5,
        opacity: 0,
        y: 100,
        rotation: -5,
        duration: 1.5,
        delay: 0.5,
        ease: "back.out(1.5)",
        onComplete: () => {
          entered.add(element);
          delete element.dataset.entranceActive;
        },
      });
    timeline.to(
      element,
      { y: -15, duration: 2.5, repeat: -1, yoyo: true, ease: "sine.inOut" },
      alreadyEntered ? 0 : 2,
    );
    const resume = () => {
      if (!entered.has(element)) element.dataset.entranceActive = "true";
      timeline.resume();
    };
    const trigger = ScrollTrigger.create({
      trigger: element.closest("section"),
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) =>
        activate(() => (self.isActive && !document.hidden ? resume() : timeline.pause())),
    });
    if (!trigger.isActive || document.hidden) timeline.pause();
    const visibility = () =>
      activate(() => (!document.hidden && trigger.isActive ? resume() : timeline.pause()));
    visibility();
    document.addEventListener("visibilitychange", visibility);
    cleanups.push(() => document.removeEventListener("visibilitychange", visibility));
  });
  // Hidden responsive siblings still count in the authored parallax sequence.
  allTargets
    .filter((element) => element.dataset.motion === "parallax")
    .forEach((element, index) => {
      if (!visible.includes(element)) return;
      const target = element.dataset.motionChild ? motionChild(element) : element;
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
    targets("inertia").forEach((element) => {
      const target = element.dataset.motionChild ? motionChild(element) : element;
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
            x: gsap.utils.clamp(-500, 500, ((event.clientX - previous.clientX) * 1000) / elapsed),
            y: gsap.utils.clamp(-500, 500, ((event.clientY - previous.clientY) * 1000) / elapsed),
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
  return () => {
    cleanups.forEach((cleanup) => cleanup());
    visible.forEach((element) => {
      delete element.dataset.entranceActive;
    });
  };
}
