"use client";

import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./text-motion.module.css";

gsap.registerPlugin(SplitText, ScrollTrigger);
const completed = new WeakSet<Element>();

/** Animate inner text only: the approved Figma matrix stays on its parent. */
export function createTextMotion(
  root: HTMLElement,
  contextSafe: (fn: () => void) => () => void,
) {
  const waiting: (HTMLElement | SVGElement)[] = [];
  root
    .querySelectorAll<HTMLElement>(
      "[data-motion='pop'], [data-motion='chars'], [data-motion='lines']",
    )
    .forEach((element) => {
      if (!element.getClientRects().length) return;
      if (completed.has(element)) return;
      const lines = element.dataset.motion === "lines";
      const chars = element.dataset.motion === "chars";
      const accessibleLabel = element.innerText.replace(/\s+/g, " ").trim();
      element.dataset.revealPending = "true";
      waiting.push(element);
      const reveal = contextSafe(() => {
        delete element.dataset.revealPending;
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
            if (split.masks.length) gsap.set(split.masks, { display: "block", position: "relative" });
            const units = lines ? split.lines : chars ? split.chars : split.words;
            if (!units.length) return;
            if (completed.has(element))
              return gsap.set(units, {
                y: 0,
                yPercent: 0,
                rotation: 0,
                scale: 1,
                opacity: 1,
              });
            return gsap.from(units, {
              yPercent: lines ? 100 : 0,
              y: lines ? 0 : (index: number) => 18 + (index % 4) * 7,
              rotation: lines
                ? 0
                : (index: number) => [-12, 8, -6, 14][index % 4],
              scale: lines ? 1 : 0,
              opacity: lines ? 1 : 0,
              duration: lines ? 1.4 : 0.72,
              stagger: lines ? 0.15 : 0.055,
              ease: lines ? "power4.out" : "back.out(2.35)",
              onComplete: () => {
                completed.add(element);
                // Once revealed, original text handles resizing without observers or masks.
                split.revert();
              },
            });
          },
        });
      });
      ScrollTrigger.create({
        trigger: element,
        start: lines ? "top 95%" : "top 88%",
        once: true,
        onEnter: reveal,
      });
    });
  root
    .querySelectorAll<SVGElement>("[data-motion='arc']")
    .forEach((element) => {
      if (!element.getClientRects().length) return;
      if (completed.has(element)) return;
      // Each SVG glyph already has an authored rotation. Animate its parent group.
      // SVGs can carry the same dataset marker as text containers.
      element.dataset.revealPending = "true";
      waiting.push(element);
      const reveal = contextSafe(() => {
        delete element.dataset.revealPending;
        gsap.from(element.querySelectorAll("[data-pop-glyph]"), {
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
          },
        });
      });
      ScrollTrigger.create({
        trigger: element,
        start: "top 88%",
        once: true,
        onEnter: reveal,
      });
    });
  return () => waiting.forEach((element) => {
    delete element.dataset.revealPending;
  });
}
