import { initialIntroDesign as design } from "@/lib/motion/intro-data";
import {
  initialIntroTiming,
  initialIntroViewport as viewport,
  type IntroFrame,
} from "@/lib/motion/intro-config";
import type { IntroPlaybackState } from "@/lib/motion/intro-playback";
import { getIntroHopPose } from "@/lib/motion/intro-hop";
import {
  getIntroExitPose,
  getIntroFallProgress,
  getIntroFirstLanding,
  getIntroViewportTravel,
} from "@/lib/motion/intro-viewport";
import { sampleMotionTrack } from "@/lib/motion/keyframe-track";
import { getIntroContactFrame, getIntroContactInset } from "@/lib/motion/intro-contact";
import { getIntroFrameMatrix } from "@/lib/motion/intro-transform";
import { createIntroContactBlend, getIntroJellyMatrix } from "@/lib/motion/intro-jelly";

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function createIntroStatus(root: HTMLElement) {
  const captions = root.querySelectorAll<HTMLElement>("[data-intro-caption]");
  const progress = root.querySelector<HTMLElement>("[data-intro-progress]")!;
  const fill = root.querySelector<HTMLElement>("[data-intro-progress-fill]")!;
  const show = (caption: HTMLElement, enter: number, leave: number) => {
    caption.style.opacity = String(enter * (1 - leave));
    caption.style.transform = `translateY(${(1 - enter) * 17 - leave * 15}px)`;
  };
  return ({ time, delayed, readiness }: IntroPlaybackState, baseFill: number) => {
    const ready = readiness !== "pending";
    if (readiness === "fallback") {
      const fallback = captions[2].parentElement!.dataset.introFallback!;
      if (captions[2].textContent !== fallback) captions[2].textContent = fallback;
    }
    const change = delayed ? initialIntroTiming.hopStart : initialIntroTiming.captionChange;
    const fade = delayed ? 0.055 : 0.09;
    show(captions[0], 1, clamp((time - 0.61) / 0.09));
    show(captions[1], clamp((time - 0.7) / 0.1), ready ? clamp((time - change) / fade) : 0);
    show(
      captions[2],
      ready ? clamp((time - change - fade) / (delayed ? 0.075 : 0.095)) : 0,
      clamp((time - initialIntroTiming.exit - 0.04) / 0.095),
    );

    // Reserve the last 6% for the actual handoff, including the timeout path.
    const end = initialIntroTiming.hopStart + (delayed ? 0.1 : 0);
    const beat = ready ? clamp(1 + (time - end) / (delayed ? 0.1 : 0.15)) : 0;
    const fraction = 0.94 * baseFill + 0.06 * beat * beat * (3 - 2 * beat);
    fill.style.transform = `scaleX(${fraction})`;
    progress.style.opacity = String(clamp(1 - (time - end) / 0.16));
    const percent = String(Math.floor(fraction * 100 + 1e-6));
    if (progress.ariaValueNow !== percent) progress.ariaValueNow = percent;
  };
}

export function createIntroRenderer(root: HTMLElement) {
  const renderStatus = createIntroStatus(root);
  const frames = [design.cluster, ...design.products];
  const targets = new Map(
    [...root.querySelectorAll<HTMLElement>("[data-intro-node]")].map((element) => [
      element.dataset.introNode,
      element,
    ]),
  );
  const sample = (
    frame: IntroFrame,
    property: keyof IntroFrame["tracks"],
    time: number,
    fallback = 0,
  ) => sampleMotionTrack(frame.tracks[property], time, design.easings, fallback);
  const hop = root.querySelector<HTMLElement>("[data-intro-hop]")!;
  const contacts = design.products.map((product) => ({
    product,
    element: root.querySelector<HTMLElement>(`[data-intro-contact="${product.id}"]`)!,
    // Contact padding is static source geometry, not a per-frame calculation.
    insets: new Map(product.states.map((state) => [state, getIntroContactInset(state)])),
    blend: createIntroContactBlend(product.states),
  }));
  const falls = new Map<
    IntroFrame,
    { landing: ReturnType<typeof getIntroFirstLanding>; travel: number }
  >(
    design.products.map((product) => [
      product,
      {
        landing: getIntroFirstLanding(product.tracks.y!),
        travel: 0,
      },
    ]),
  );
  let lastTime = -1;
  let exitTravel = 0;
  const resize = (top: number, designScale: number) => {
    lastTime = -1;
    const scale = designScale * viewport.compositionScale;
    const offset =
      top +
      designScale *
        ((1 - viewport.compositionScale) * viewport.originY +
          viewport.compositionScale * design.cluster.matrix[5]);
    let bottom = 0;
    for (const product of design.products) {
      const [, b, , d, , y] = product.matrix;
      const sourceBottom = y + Math.max(0, b * product.width) + Math.max(0, d * product.height);
      const screenBottom = offset + sourceBottom * scale;
      bottom = Math.max(bottom, screenBottom);
      falls.get(product)!.travel = getIntroViewportTravel(
        screenBottom,
        scale,
        viewport.dropDistance,
      );
    }
    exitTravel = getIntroViewportTravel(bottom, scale, viewport.exitDistance);
  };
  const matrix = (frame: IntroFrame, time: number, inset?: readonly number[]) =>
    getIntroFrameMatrix(
      frame,
      {
        x: sample(frame, "x", time),
        y: sample(frame, "y", time),
        rotation: sample(frame, "rotation", time),
        scaleX: sample(frame, "scaleX", time, 1),
        scaleY: sample(frame, "scaleY", time, 1),
      },
      inset,
    );
  const render = (time: number, state: IntroPlaybackState) => {
    // Only the cluster breathes while waiting for the page.
    const changed = time !== lastTime;
    lastTime = time;
    if (changed) {
      const pose = getIntroHopPose(
        state.time,
        initialIntroTiming.hopStart,
        initialIntroTiming.exit,
      );
      hop.style.transform = `translateY(${pose.y}px) rotate(${pose.rotation}deg) scale(${pose.scaleX},${pose.scaleY})`;
      renderStatus(state, sample(design.fill, "scaleX", time));
    }
    for (const frame of frames) {
      if (!changed && frame !== design.cluster) continue;
      const element = targets.get(frame.id);
      if (!element) continue;
      const fall = falls.get(frame);
      const fraction = fall
        ? getIntroFallProgress(time, sample(frame, "y", time), fall.landing)
        : 1;
      const exit =
        frame === design.cluster
          ? getIntroExitPose(state.time, initialIntroTiming.exit, initialIntroTiming.liftDuration)
          : null;
      const opacity = exit ? exit.opacity : Math.min(sample(frame, "opacity", time, 1), fraction);
      element.style.opacity = String(opacity);
      if (opacity <= 0) continue;
      const values = exit
        ? getIntroFrameMatrix(frame, {
            x: 0,
            y: -exitTravel * exit.progress,
            rotation: 0,
            scaleX: exit.scale,
            scaleY: exit.scale,
          })
        : matrix(frame, time);
      if (exit) values[5] += (frame.height / 2) * (1 - exit.scale);
      if (fall && fraction < 1) {
        values[5] += (-fall.travel - fall.landing.startY) * (1 - fraction);
        const scale = 0.8 + 0.2 * fraction;
        values[4] += ((values[0] * frame.width + values[2] * frame.height) / 2) * (1 - scale);
        values[5] += ((values[1] * frame.width + values[3] * frame.height) / 2) * (1 - scale);
        for (let i = 0; i < 4; i++) values[i] *= scale;
      }
      if (frame === design.cluster && state.waiting > 0) {
        values[5] -=
          1.6 *
          (1 - Math.cos((state.waiting * Math.PI * 2) / 1.6)) *
          (1 - Math.exp(-state.waiting * 4)) *
          clamp(1 - (state.time - initialIntroTiming.hopStart) / 0.25);
      }
      element.style.transform = `matrix(${values.join(",")})`;
    }
    if (!changed) return;
    for (const { product, element, insets, blend } of contacts) {
      if (sample(product, "opacity", time, 1) <= 0) continue;
      const contact = getIntroContactFrame(product.states, time);
      if (!contact) continue;
      const pose = blend(time);
      const from = matrix(pose.from, time, insets.get(pose.from));
      const to = pose.mix > 0 ? matrix(pose.to, time, insets.get(pose.to)) : from;
      const values = getIntroJellyMatrix(from, to, pose.mix, product.width, product.height);
      element.style.transform = `matrix(${values.join(",")})`;
    }
  };
  return { render, resize };
}
