import { gsap } from "gsap";
import { initialIntroTiming as timing } from "@/lib/motion/intro-config";
import { initialIntroDesign as design } from "@/lib/motion/intro-data";
import { introVectors } from "@/config/storefront/intro";
import { transitionWavePath, type WavePoints } from "@/lib/motion/transition-config";
import { createIntroPlayback, getIntroSourceTime } from "@/lib/motion/intro-playback";
import { completeReloadScroll } from "@/lib/motion/reload-scroll";
import { releaseRouteMotion } from "../transition/route-motion";
import { createIntroRenderer } from "./intro-player";
import { watchIntroPageReadiness } from "./intro-page-readiness";

/** Called inside the preference's GSAP context, after its conditional chunk loads. */
export function createInitialIntro(
  root: HTMLDivElement,
  safe: (callback: () => void) => () => void,
  unlock: () => void,
) {
  const html = document.documentElement;
  const progress = root.querySelector<HTMLElement>("[data-intro-progress]");
  const sprites = [...root.querySelectorAll<HTMLImageElement>("[data-intro-vector]")];
  const spriteSource = (sprite: HTMLImageElement) => introVectors[sprite.dataset.introVector!].src;
  const stage = root.querySelector<HTMLElement>("[data-intro-stage]")!;
  const sourceFrame = root.querySelector<HTMLElement>("[data-intro-design]")!;
  const { render, resize } = createIntroRenderer(root);
  const resizeStage = () => {
    const bounds = stage.getBoundingClientRect();
    const scale = bounds.width / design.width;
    sourceFrame.style.transform = `scale(${scale})`;
    resize(bounds.top, scale);
  };
  const curtains = [...root.querySelectorAll<SVGPathElement>("[data-intro-curtain]")];
  if (!progress || curtains.length !== 3) throw new Error("Incomplete initial intro markup");
  resizeStage();
  const resizeObserver = new ResizeObserver(resizeStage);
  resizeObserver.observe(stage);
  root.style.removeProperty("display");
  curtains.forEach((curtain) =>
    curtain.setAttribute("d", transitionWavePath({ left: 101, right: 101, center: 101 }, "top")),
  );
  root.dataset.initialIntroReady = "true";
  let disposed = false;
  let finished = false;
  let pageAssetsReady = false;
  let stopReadiness = () => {};
  const assetTimers = new Set<number>();
  const waitForAssets = (assets: Promise<unknown>[]) => {
    let timer = 0;
    return Promise.race([
      Promise.allSettled(assets),
      new Promise<void>((resolve) => {
        timer = window.setTimeout(resolve, timing.assetTimeout);
        assetTimers.add(timer);
      }),
    ]).finally(() => {
      window.clearTimeout(timer);
      assetTimers.delete(timer);
    });
  };
  const finish = safe(() => {
    if (disposed || finished) return;
    completeReloadScroll();
    finished = true;
    gsap.ticker.remove(tick);
    curtainsTimeline.kill();
    stopReadiness();
    window.clearTimeout(failOpen);
    assetTimers.forEach((timer) => window.clearTimeout(timer));
    delete html.dataset.initialIntro;
    root.style.display = "none";
    sprites.forEach((sprite) => sprite.removeAttribute("src"));
    resizeObserver.disconnect();
    unlock();
    releaseRouteMotion();
  });
  const playback = createIntroPlayback(timing);
  render(0);
  const curtainsTimeline = gsap.timeline({ paused: true });
  const failOpen = window.setTimeout(finish, timing.failOpen);
  let revealing = false;
  const tick = (_time: number, deltaTime: number) => {
    if (disposed || finished) return;
    const state = playback.advance(deltaTime / 1000, pageAssetsReady);
    if (state.revealStarted && !revealing) {
      completeReloadScroll();
      revealing = true;
      stopReadiness();
    }
    root.dataset.initialIntroStage = revealing
      ? "revealing"
      : state.waiting > 0
        ? "waiting"
        : "playing";
    root.dataset.introPlaybackTime = state.time.toFixed(3);
    root.dataset.introSpeed = state.speed.toFixed(3);
    render(getIntroSourceTime(state.time, timing, design.exit, design.duration), {
      playbackTime: state.time,
      waiting: state.waiting,
      // Ease the waiting breath out into the existing upward exit.
      holdBlend: Math.max(0, 1 - (state.time - timing.exit) / 0.25),
      ready: pageAssetsReady,
    });
    if (revealing) curtainsTimeline.time(Math.max(0, state.time - timing.exit));
    if (state.finished) finish();
  };
  // Start readiness work while the intro's own artwork/fonts are being prepared.
  stopReadiness = watchIntroPageReadiness(timing.pageAssetTimeout, (ready) => {
    if (disposed || finished || revealing) return;
    pageAssetsReady = ready;
    root.dataset.introPageReady = String(ready);
  });

  // Await only above-the-fold images and fonts, with a bounded fallback for failed assets.
  const imagePromises = [...new Set(sprites.map(spriteSource))].map((src) => {
    const image = new Image();
    image.src = src;
    return image.decode();
  });
  // Reduced-motion visits never request these frames; release their DOM
  // references when this document's one initial intro has finished.
  sprites.forEach((sprite) => {
    sprite.src = spriteSource(sprite);
  });
  const start = safe(() => {
    if (disposed || finished) return;
    root.dataset.introAssetsReady = "true";
    gsap.ticker.add(tick);
  }) as () => void;
  void waitForAssets([document.fonts.ready, ...imagePromises]).then(start);
  [...curtains].reverse().forEach((curtain, index) => {
    const points: WavePoints = { left: 101, right: 101, center: 101 };
    const draw = () => curtain.setAttribute("d", transitionWavePath(points, "top"));
    curtainsTimeline
      .to(
        points,
        { left: -1, right: -1, duration: timing.curtainSides, ease: "power2.inOut" },
        index * timing.curtainStagger,
      )
      .to(
        points,
        { center: -1, duration: timing.curtainCenter, ease: "power4.inOut", onUpdate: draw },
        index * timing.curtainStagger,
      );
  });
  return () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    disposed = true;
    resizeObserver.disconnect();
    unlock();
    gsap.ticker.remove(tick);
    curtainsTimeline.kill();
    stopReadiness();
    window.clearTimeout(failOpen);
    assetTimers.forEach((timer) => window.clearTimeout(timer));
    delete root.dataset.initialIntroReady;
    delete root.dataset.introAssetsReady;
  };
}
