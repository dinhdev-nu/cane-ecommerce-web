"use client";

import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./text-motion.module.css";
import { createRevealWarmup } from "./reveal-warmup";

gsap.registerPlugin(SplitText, ScrollTrigger);

/** Animate inner text only: the approved Figma matrix stays on its parent. */
export function createTextMotion(
  root: HTMLElement,
  contextSafe: (fn: () => void) => () => void,
  completed: WeakSet<Element>,
  activate: (callback: () => void) => void,
) {
  const waiting: (HTMLElement | SVGElement)[] = [];
  const warmup = createRevealWarmup();
  // Read every label/visibility before setting markers or creating layout-aware triggers.
  const textTargets = [
    ...root.querySelectorAll<HTMLElement>(
      "[data-motion='pop'], [data-motion='chars'], [data-motion='lines']",
    ),
  ]
    .filter((element) => element.getClientRects().length && !completed.has(element))
    .map((element) => ({
      element,
      // Prepaint gates can hide innerText while controllers prepare behind the intro.
      accessibleLabel: (
        element.getAttribute("aria-label") ||
        element.innerText ||
        Array.from(element.childNodes, (node) =>
          node instanceof HTMLBRElement ? " " : node.textContent,
        ).join("")
      )
        .replace(/\s+/g, " ")
        .trim(),
    }));
  const arcTargets = [...root.querySelectorAll<SVGElement>("[data-motion='arc']")].filter(
    (element) => element.getClientRects().length && !completed.has(element),
  );
  for (const element of [...textTargets.map((target) => target.element), ...arcTargets]) {
    element.dataset.revealPending = "true";
    waiting.push(element);
  }
  textTargets.forEach(({ element, accessibleLabel }) => {
    const lines = element.dataset.motion === "lines";
    const chars = element.dataset.motion === "chars";
    const randomPop = element.dataset.motionVariant === "random";
    let prepared = false;
    let entered = false;
    let currentEntrance: gsap.core.Tween | undefined;
    const play = (entrance: gsap.core.Tween) => {
      if (!entered) return;
      activate(() => {
        if (currentEntrance !== entrance) return;
        delete element.dataset.revealPending;
        element.dataset.entranceActive = "true";
        entrance.play();
      });
    };
    const prepare = contextSafe(() => {
      if (prepared || completed.has(element)) return;
      prepared = true;
      SplitText.create(element, {
        type: lines ? "lines" : chars ? "words,chars" : "words",
        mask: lines ? "lines" : undefined,
        autoSplit: true,
        tag: "span",
        linesClass: styles.line,
        wordsClass: styles.unit,
        charsClass: styles.unit,
        reduceWhiteSpace: false,
        onSplit(split) {
          // textContent concatenates <br> and nested blocks; keep the readable heading.
          element.setAttribute("aria-label", accessibleLabel);
          // SplitText leaves spans inline; masks must retain the authored line breaks.
          if (split.masks.length) {
            gsap.set(split.masks, {
              display: "block",
              position: "relative",
              overflow: "visible",
              clipPath: "inset(-0.4em -100% -0.25em)",
            });
          }
          const units = lines ? split.lines : chars ? split.chars : split.words;
          if (!units.length) {
            if (entered)
              activate(() => {
                delete element.dataset.revealPending;
              });
            return;
          }
          if (completed.has(element))
            return gsap.set(units, {
              y: 0,
              yPercent: 0,
              rotation: 0,
              scale: 1,
              opacity: 1,
            });
          const entrance = gsap.from(units, {
            paused: true,
            immediateRender: true,
            lazy: false,
            yPercent: lines ? 100 : 0,
            y: lines
              ? "0.65em" // Clear both mask extensions (0.4em above and 0.25em below).
              : randomPop
                ? () => gsap.utils.random(18, 40)
                : (index: number) => 18 + (index % 4) * 7,
            rotation: lines
              ? 0
              : randomPop
                ? () => gsap.utils.random(-16, 16)
                : (index: number) => [-12, 8, -6, 14][index % 4],
            scale: lines ? 1 : 0,
            opacity: lines ? 1 : 0,
            duration: lines ? 1.4 : 0.72,
            stagger: lines ? 0.15 : 0.055,
            ease: lines ? "power4.out" : "back.out(2.35)",
            delay: Number(element.dataset.motionDelay) || 0,
            ...(element.dataset.motionOrigin
              ? { transformOrigin: element.dataset.motionOrigin }
              : {}),
            onComplete: () => {
              completed.add(element);
              delete element.dataset.entranceActive;
              // Once revealed, original text handles resizing without observers or masks.
              split.revert();
            },
          });
          currentEntrance = entrance;
          // autoSplit may replace a prepared tween before it enters or behind a curtain.
          play(entrance);
          return entrance;
        },
      });
    });
    const rail = element.closest("[data-autoplay-track]")?.parentElement;
    if (rail) warmup.add(rail, prepare);
    const reveal = () => {
      entered = true;
      if (!prepared) prepare();
      else if (currentEntrance) play(currentEntrance);
      else
        activate(() => {
          delete element.dataset.revealPending;
        });
    };
    ScrollTrigger.create({
      trigger: element,
      start: element.dataset.motionStart || (lines ? "top 95%" : "top 88%"),
      once: true,
      onEnter: reveal,
    });
  });
  arcTargets.forEach((element) => {
    // Each SVG glyph already has an authored rotation. Animate its parent group.
    // SVGs can carry the same dataset marker as text containers.
    const reveal = contextSafe(() => {
      const entrance = gsap.from(element.querySelectorAll("[data-pop-glyph]"), {
        paused: true,
        immediateRender: true,
        lazy: false,
        y: 32,
        scale: 0,
        opacity: 0,
        transformOrigin: "50% 50%",
        transformBox: "fill-box",
        duration: 0.72,
        stagger: 0.025,
        ease: "back.out(2.35)",
        onComplete: () => {
          completed.add(element);
          delete element.dataset.entranceActive;
        },
      });
      activate(() => {
        delete element.dataset.revealPending;
        element.dataset.entranceActive = "true";
        entrance.play();
      });
    });
    ScrollTrigger.create({
      trigger: element,
      start: "top 88%",
      once: true,
      onEnter: reveal,
    });
  });
  return () => {
    warmup.dispose();
    waiting.forEach((element) => {
      delete element.dataset.revealPending;
      delete element.dataset.entranceActive;
    });
  };
}
