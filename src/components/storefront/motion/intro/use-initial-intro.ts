"use client";

import { type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { initialIntroTiming as timing, initialIntroDesign as design } from "@/lib/motion/intro-config";
import { introVectors } from "@/config/storefront/intro";
import { transitionWavePath, type WavePoints } from "@/lib/motion/transition-config";
import { releaseRouteMotion } from "../transition/route-motion";
import { getPageCriticalImages } from "../scene/page-images";
import { createIntroRenderer } from "./intro-player";

gsap.registerPlugin(useGSAP);

export function useInitialIntro(ref: RefObject<HTMLDivElement | null>) {
  useGSAP((_context, contextSafe) => {
    const root = ref.current;
    const html = document.documentElement;
    if (!root || html.dataset.initialIntro !== "pending" || !contextSafe) return;
    // The preference may change between parsing the prepaint script and hydration.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      delete html.dataset.initialIntro;
      releaseRouteMotion();
      return;
    }
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", (_mediaContext, safe) => {
      if (!safe || html.dataset.initialIntro !== "pending") return;
      const progress = root.querySelector<HTMLElement>("[data-intro-progress]");
      const sprites = [...root.querySelectorAll<HTMLImageElement>("[data-intro-vector]")];
      const spriteSource = (sprite: HTMLImageElement) => introVectors[sprite.dataset.introVector!].src;
      const stage = root.querySelector<HTMLElement>("[data-intro-stage]")!;
      const sourceFrame = root.querySelector<HTMLElement>("[data-intro-design]")!;
      const resizeStage = () => {
        sourceFrame.style.transform = `scale(${stage.getBoundingClientRect().width / design.width})`;
      };
      const curtains = [...root.querySelectorAll<SVGPathElement>("[data-intro-curtain]")];
      if (!progress || curtains.length !== 3) return;
      resizeStage();
      const resizeObserver = new ResizeObserver(resizeStage);
      resizeObserver.observe(stage);
      root.style.removeProperty("display");
      curtains.forEach(curtain => curtain.setAttribute("d", transitionWavePath({ left: 101, right: 101, center: 101 }, "top")));
      root.dataset.initialIntroReady = "true";
      let disposed = false;
      let finished = false;
      let frame = 0;
      let assetsReady = false;
      let pageAssetsRequested = false;
      let pageAssetsReady = false;
      const assetTimers = new Set<number>();
      const waitForAssets = (assets: Promise<unknown>[]) => {
        let timer = 0;
        return Promise.race([
          Promise.allSettled(assets),
          new Promise<void>(resolve => {
            timer = window.setTimeout(resolve, timing.assetTimeout);
            assetTimers.add(timer);
          }),
        ]).finally(() => {
          window.clearTimeout(timer);
          assetTimers.delete(timer);
        });
      };
      const content = new Map<HTMLElement, boolean>();
      const lockHydratedContent = () => {
        document.querySelectorAll<HTMLElement>("header, main, footer").forEach(element => {
          const hydrated = element.matches("header") || element.dataset.motionReady === "true" ||
            element.querySelector("[data-motion-ready]");
          if (!hydrated || content.has(element)) return;
          content.set(element, element.inert);
          element.inert = true;
        });
      };
      // Route HTML may stream after the shell; wait for its own hydration marker before mutation.
      const hydrationObserver = new MutationObserver(lockHydratedContent);
      hydrationObserver.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["data-motion-ready"] });
      lockHydratedContent();
      const unlock = () => {
        hydrationObserver.disconnect();
        content.forEach((previousInert, element) => { element.inert = previousInert; });
        content.clear();
      };
      const finish = safe(() => {
        if (disposed || finished) return;
        finished = true;
        cancelAnimationFrame(frame);
        window.clearTimeout(failOpen);
        assetTimers.forEach(timer => window.clearTimeout(timer));
        delete html.dataset.initialIntro;
        root.style.display = "none";
        sprites.forEach(sprite => sprite.removeAttribute("src"));
        resizeObserver.disconnect();
        unlock();
        releaseRouteMotion();
      });
      const render = createIntroRenderer(root);
      const clock = { time: 0 };
      render(0);
      const timeline = gsap.timeline({ paused: true, onComplete: () => finish() });
      const failOpen = window.setTimeout(() => timeline.progress(1), timing.failOpen);
      timeline.to(clock, { time: design.duration, duration: design.duration, ease: "none", onUpdate: () => render(clock.time) }, 0);

      // Await only above-the-fold images and fonts, with a bounded fallback for failed assets.
      const imagePromises = [...new Set(sprites.map(spriteSource))].map(src => {
        const image = new Image();
        image.src = src;
        return image.decode();
      });
      // Reduced-motion visits never request these frames; release their DOM
      // references when this document's one initial intro has finished.
      sprites.forEach(sprite => { sprite.src = spriteSource(sprite); });
      const start = safe(() => {
        if (disposed || finished) return;
        assetsReady = true;
        root.dataset.introAssetsReady = "true";
        timeline.play();
      }) as () => void;
      void waitForAssets([document.fonts.ready, ...imagePromises]).then(start);
      timeline.addPause(timing.exit, safe(() => {
        const continueWhenReady = () => {
          if (disposed || finished) return;
          const page = [...document.querySelectorAll<HTMLElement>("[data-page-path]")]
            .find(page => page.getClientRects().length && page.dataset.motionReady === "true");
          if (!assetsReady || !page) {
            frame = requestAnimationFrame(continueWhenReady);
            return;
          }
          // The destination may stream after the shell, so discover its artwork now.
          if (!pageAssetsRequested) {
            pageAssetsRequested = true;
            void waitForAssets(getPageCriticalImages(page).map(image => image.decode()))
              .then(() => { if (!disposed) pageAssetsReady = true; });
          }
          if (!pageAssetsReady) {
            frame = requestAnimationFrame(continueWhenReady);
            return;
          }
          progress.setAttribute("aria-valuenow", "100");
          root.dataset.initialIntroStage = "revealing";
          timeline.play();
        };
        continueWhenReady();
      }) as () => void);
      [...curtains].reverse().forEach((curtain, index) => {
        const points: WavePoints = { left: 101, right: 101, center: 101 };
        const draw = () => curtain.setAttribute("d", transitionWavePath(points, "top"));
        timeline.to(points, { left: -1, right: -1, duration: timing.curtainSides, ease: "power2.inOut" }, timing.exit + index * timing.curtainStagger)
          .to(points, { center: -1, duration: timing.curtainCenter, ease: "power4.inOut", onUpdate: draw }, timing.exit + index * timing.curtainStagger);
      });
      return () => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
        disposed = true;
        resizeObserver.disconnect();
        unlock();
        cancelAnimationFrame(frame);
        window.clearTimeout(failOpen);
        assetTimers.forEach(timer => window.clearTimeout(timer));
        delete root.dataset.initialIntroReady;
        delete root.dataset.introAssetsReady;
      };
    });
    return () => {
      media.revert();
    };
  }, { scope: ref });
}
