import { gsap } from "gsap";
import { initialIntroTiming as timing } from "@/lib/motion/intro-config";
import { initialIntroDesign as design } from "@/lib/motion/intro-data";
import { introVectors } from "@/config/storefront/intro";
import {
  createIntroPlayback,
  getIntroSourceTime,
  type IntroReadiness,
} from "@/lib/motion/intro-playback";
import { completeReloadScroll } from "@/lib/motion/reload-scroll";
import { animateCurtain } from "../transition/curtain-waves";
import { startPageEntrance } from "../transition/route-motion";
import { createIntroRenderer } from "./intro-player";
import { watchIntroPageReadiness } from "./intro-page-readiness";

/** Called inside the preference's GSAP context, after its conditional chunk loads. */
export function createInitialIntro(
  root: HTMLDivElement,
  safe: (callback: () => void) => () => void,
  finish: () => void,
) {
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
  if (curtains.length !== 3) throw new Error("Incomplete initial intro markup");
  resizeStage();
  const resizeObserver = new ResizeObserver(resizeStage);
  resizeObserver.observe(stage);
  root.style.removeProperty("display");
  root.dataset.initialIntroReady = "true";
  let disposed = false;
  let readiness: IntroReadiness = "pending";
  let assetTimer = 0;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    gsap.ticker.remove(tick);
    curtainsTimeline.kill();
    stopReadiness();
    window.clearTimeout(failOpen);
    window.clearTimeout(assetTimer);
    sprites.forEach((sprite) => sprite.removeAttribute("src"));
    resizeObserver.disconnect();
    delete root.dataset.initialIntroReady;
    delete root.dataset.introAssetsReady;
    delete root.dataset.initialIntroStage;
  };
  const playback = createIntroPlayback(timing);
  render(0, playback.advance(0, readiness));
  const curtainsTimeline = gsap.timeline({ paused: true });
  animateCurtain(curtainsTimeline, curtains, "reveal", timing.reveal);
  curtainsTimeline.call(startPageEntrance, [], timing.entrance - timing.exit);
  const failOpen = window.setTimeout(finish, timing.failOpen);
  const tick = (_time: number, deltaTime: number) => {
    if (disposed) return;
    const state = playback.advance(deltaTime / 1000, readiness);
    const nextStage = state.revealStarted
      ? "revealing"
      : state.readiness === "pending" && state.waiting > 0
        ? "waiting"
        : "playing";
    if (nextStage !== root.dataset.initialIntroStage) {
      root.dataset.initialIntroStage = nextStage;
      if (nextStage === "revealing") completeReloadScroll();
    }
    render(getIntroSourceTime(state.time, timing, design.exit, design.duration), state);
    if (state.revealStarted) curtainsTimeline.time(state.time - timing.exit, false);
    if (state.finished) finish();
  };
  // Start readiness work while the intro's own artwork/fonts are being prepared.
  const stopReadiness = watchIntroPageReadiness(timing.pageAssetTimeout, (state) => {
    readiness = state;
  });

  // Decode the actual sprites, only for visits with motion enabled.
  const images = sprites.map((sprite) => {
    sprite.src = spriteSource(sprite);
    return sprite.decode();
  });
  const start = safe(() => {
    if (disposed) return;
    window.clearTimeout(assetTimer);
    root.dataset.introAssetsReady = "true";
    gsap.ticker.add(tick);
  });
  void Promise.race([
    Promise.allSettled([document.fonts.ready, ...images]),
    new Promise<void>((resolve) => {
      assetTimer = window.setTimeout(resolve, timing.assetTimeout);
    }),
  ]).then(start);
  return dispose;
}
