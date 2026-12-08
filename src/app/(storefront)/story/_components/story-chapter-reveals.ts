import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Keep the card's resting pose separate from each part's entrance and pointer motion. */
export function createStoryChapterReveals(
  chapters: HTMLElement[],
  wide: boolean,
  revealed: WeakSet<Element>,
  activate: (callback: () => void) => void,
) {
  chapters.forEach((chapter, index) => {
    const card = chapter.querySelector<HTMLElement>("[data-story-card]");
    const title = chapter.querySelector<HTMLElement>("[data-story-title]");
    const photo = chapter.querySelector<HTMLElement>("[data-story-photo] img");
    const copy = chapter.querySelector<HTMLElement>("[data-story-copy]");
    if (!card || !title || !photo || !copy) return;

    gsap.set(card, {
      autoAlpha: 1,
      scale: wide ? 1.08 : 1.05,
      rotation: [-3, 2, -2, 3, -1][index],
      y: 0,
    });

    const parts = [
      { target: title, trigger: chapter.querySelector("h3")!, kind: "title" },
      { target: photo, trigger: photo.parentElement!, kind: "photo" },
      { target: copy, trigger: copy.parentElement!, kind: "copy" },
    ];
    parts.forEach(({ target, trigger, kind }) => {
      // Opacity keeps offscreen text and image alternatives in the accessibility tree.
      const pose = { opacity: 1, scale: 1, rotation: 0, y: 0 };
      if (revealed.has(target)) {
        gsap.set(target, pose);
        return;
      }
      const text = kind === "copy";
      const entrance = gsap.fromTo(
        target,
        {
          opacity: 0,
          scale: text ? 1 : 0.8,
          rotation: text ? 0 : index % 2 ? 7 : -7,
          y: text ? 24 : wide ? 0 : 32,
        },
        {
          ...pose,
          paused: true,
          duration: text ? 0.65 : 0.45,
          delay: text ? 0.15 : 0,
          ease: text ? "power3.out" : "back.out(2.2)",
          // A breakpoint change may interrupt a visible entrance before it completes.
          onStart: () => revealed.add(target),
        },
      );
      ScrollTrigger.create({
        trigger,
        // Measure each part's wrapper rather than its animated entrance target.
        start: "top 86%",
        once: true,
        onEnter: () => activate(() => entrance.play()),
      });
    });
  });
}
