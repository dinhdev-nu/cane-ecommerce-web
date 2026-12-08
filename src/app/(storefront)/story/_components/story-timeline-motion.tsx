"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { afterRouteTransition } from "@/components/storefront/motion/transition/route-motion";
import { createEntrancePlayback } from "@/lib/motion/entrance-playback";
import { createStoryTrail } from "./story-trail";
import { createStoryChapterReveals } from "./story-chapter-reveals";

gsap.registerPlugin(useGSAP, MotionPathPlugin, ScrollTrigger);

type TrailSegment = {
  start: number;
  end: number;
  positionAt: (progress: number) => { x: number; y: number; rotation: number };
};

const unitProgress = gsap.utils.clamp(0, 1);

/** Layout coordinates ignore the reveal/hover transforms on the card's ancestors. */
function photoLayout(photo: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let node: HTMLElement | null = photo; node && node !== root;) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, width: photo.offsetWidth, height: photo.offsetHeight };
}

export function StoryTimelineMotion({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const root = ref.current;
      const trail = root?.querySelector<SVGSVGElement>("[data-story-trail]");
      if (!root || !trail) return;

      const media = gsap.matchMedia();
      const revealed = new WeakSet<Element>();
      media.add(
        storefrontMotionMedia,
        ({ conditions }, contextSafe) => {
          if (!conditions || !contextSafe || !root.getClientRects().length) return;

          const wide = conditions.wide;
          const chapters = [...root.querySelectorAll<HTMLElement>("[data-story-chapter]")];
          const art = [...root.querySelectorAll<HTMLElement>("[data-story-art]")];
          const paths = [...trail.querySelectorAll("path")];
          const originalPaths = paths.map((path) => path.getAttribute("d")!);
          const originalViewBox = trail.getAttribute("viewBox")!;
          const playback = createEntrancePlayback();
          let height = 0;
          let segments: TrailSegment[] = [];
          let resizeFrame = 0;
          const measure = () => {
            const bounds = root.getBoundingClientRect();
            height = bounds.height;
            if (wide) {
              // Read stable geometry together, then update the SVG once per refresh.
              const photos = chapters.map((chapter) =>
                photoLayout(chapter.querySelector<HTMLElement>("img")!, root),
              );
              const geometry = createStoryTrail(photos);
              trail.setAttribute("viewBox", `0 0 ${bounds.width} ${height}`);
              root.dataset.storyPathReady = "true";
              segments = geometry.map(({ d, start, end }, index) => {
                paths[index].setAttribute("d", d);
                const rawPath = MotionPathPlugin.cacheRawPathMeasurements(
                  MotionPathPlugin.getRawPath(d),
                );
                return {
                  start,
                  end,
                  positionAt(progress) {
                    const { x, y, angle } = MotionPathPlugin.getPositionOnPath(
                      rawPath,
                      progress,
                      true,
                    ) as gsap.plugins.getRelativePositionObject;
                    // A labelled bottle must remain readable, rather than turning upside down.
                    return { x, y, rotation: gsap.utils.clamp(-18, 18, (angle - 90) * 0.2) };
                  },
                };
              });
              return;
            }
            const chapterBounds = chapters.map((chapter) => chapter.getBoundingClientRect());
            segments = art.map((item, index) => {
              const start = chapterBounds[index].bottom - bounds.top;
              const end = chapterBounds[index + 1].top - bounds.top;
              // Keep the decoration in the gap even when the chapter heights change.
              const pad = Math.min(
                item.offsetWidth / 2 + chapterBounds[index].height * 0.025 + 8,
                (end - start) / 2,
              );
              return {
                start,
                end,
                positionAt: (progress) => ({
                  x: bounds.width / 2,
                  y: gsap.utils.interpolate(start + pad, end - pad, progress),
                  rotation: 90,
                }),
              };
            });
          };

          const playhead = { progress: 0 };
          const render = () => {
            const position = playhead.progress * height;
            segments.forEach(({ start, end, positionAt }, index) => {
              const progress = unitProgress((position - start) / Math.max(1, end - start));
              const { x, y, rotation } = positionAt(progress);
              const item = art[index];
              item.style.translate = `${x}px ${y}px`;
              item.style.setProperty("--story-rotation", `${rotation}deg`);
              item.style.opacity = String(
                wide
                  ? Number(progress > 0 && progress < 1)
                  : Math.min(1, 6 * progress, 6 * (1 - progress)),
              );
            });
          };

          measure();
          let refreshScene = measure;
          // Fonts/content can reflow without a window resize. Refresh only this scene.
          const resize = new ResizeObserver(() => {
            cancelAnimationFrame(resizeFrame);
            resizeFrame = requestAnimationFrame(() => {
              refreshScene();
            });
          });
          resize.observe(root);
          const cleanup = () => {
            resize.disconnect();
            cancelAnimationFrame(resizeFrame);
            playback.cancel();
            delete root.dataset.storyMotion;
            delete root.dataset.storyPathReady;
            trail.setAttribute("viewBox", originalViewBox);
            paths.forEach((path, index) => path.setAttribute("d", originalPaths[index]));
            art.forEach((item) => {
              item.style.removeProperty("translate");
              item.style.removeProperty("opacity");
              item.style.removeProperty("--story-rotation");
            });
          };
          // The static, accessible version still gets an accurately fitted desktop rail.
          if (!conditions.motion) return cleanup;
          root.dataset.storyMotion = "true";

          createStoryChapterReveals(chapters, Boolean(wide), revealed, playback.run);

          render();
          const driver = gsap.fromTo(
            playhead,
            { progress: 0 },
            {
              progress: 1,
              ease: "none",
              onUpdate: render,
              scrollTrigger: {
                trigger: root,
                start: "top 62%",
                end: "bottom 62%",
                scrub: 0.55,
                onRefreshInit: measure,
                onRefresh: (self) => {
                  // A resize changes the scroll range. Render its new position immediately.
                  playhead.progress = self.progress;
                  render();
                },
              },
            },
          );
          refreshScene = () => driver.scrollTrigger?.refresh();
          const cancelWait = afterRouteTransition(
            root,
            contextSafe(() => playback.release()) as () => void,
          );
          return () => {
            cancelWait();
            cleanup();
          };
        },
        ref,
      );
      return () => media.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
