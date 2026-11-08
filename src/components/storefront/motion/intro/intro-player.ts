import { initialIntroDesign as design } from "@/lib/motion/intro-data";
import {
  initialIntroTiming,
  initialIntroViewport as viewport,
  type IntroFrame,
} from "@/lib/motion/intro-config";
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

export function createIntroRenderer(root: HTMLElement) {
  const frames = [design.cluster, design.status, ...design.products, ...design.captions];
  const targets = new Map(
    [...root.querySelectorAll<HTMLElement | SVGElement>("[data-intro-node]")].map((element) => [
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
  const progress = root.querySelector<HTMLElement>("[data-intro-progress]")!;
  const fill = root.querySelector<HTMLElement>("[data-intro-progress-fill]")!;
  const hop = root.querySelector<HTMLElement>("[data-intro-hop]")!;
  const attributes = new WeakMap<Element, Record<string, string>>();
  const setAttribute = (
    element: HTMLElement | SVGElement,
    name: "opacity" | "transform",
    value: string,
  ) => {
    const previous = attributes.get(element) ?? {};
    if (previous[name] === value) return;
    if (element instanceof SVGElement) element.setAttribute(name, value);
    else element.style[name] = value;
    previous[name] = value;
    attributes.set(element, previous);
  };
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
  let exitTravel = 0;
  const resize = (top: number, designScale: number) => {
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
  const render = (
    time: number,
    options = { playbackTime: 0, waiting: 0, holdBlend: 0, ready: true },
  ) => {
    const pose = getIntroHopPose(
      options.playbackTime,
      initialIntroTiming.hopStart,
      initialIntroTiming.exit,
    );
    setAttribute(
      hop,
      "transform",
      `translateY(${pose.y}px) rotate(${pose.rotation}deg) scale(${pose.scaleX},${pose.scaleY})`,
    );
    for (const frame of frames) {
      const element = targets.get(frame.id);
      if (!element) continue;
      const fall = falls.get(frame);
      const fraction = fall
        ? getIntroFallProgress(time, sample(frame, "y", time), fall.landing)
        : 1;
      const exit =
        frame === design.cluster
          ? getIntroExitPose(
              options.playbackTime,
              initialIntroTiming.exit,
              initialIntroTiming.liftDuration,
            )
          : null;
      const opacity = exit ? exit.opacity : Math.min(sample(frame, "opacity", time, 1), fraction);
      setAttribute(element, "opacity", String(opacity));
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
      if (frame === design.cluster && options.waiting > 0) {
        values[5] -=
          1.6 *
          (1 - Math.cos((options.waiting * Math.PI * 2) / 1.6)) *
          (1 - Math.exp(-options.waiting * 4)) *
          options.holdBlend;
      }
      setAttribute(element, "transform", `matrix(${values.join(",")})`);
    }
    for (const { product, element, insets, blend } of contacts) {
      if (sample(product, "opacity", time, 1) <= 0) continue;
      const contact = getIntroContactFrame(product.states, time);
      if (!contact) continue;
      const pose = blend(time);
      const from = matrix(pose.from, time, insets.get(pose.from));
      const to = pose.mix > 0 ? matrix(pose.to, time, insets.get(pose.to)) : from;
      const values = getIntroJellyMatrix(from, to, pose.mix, product.width, product.height);
      setAttribute(element, "transform", `matrix(${values.join(",")})`);
    }
    const fraction = Math.min(options.ready ? 1 : 0.94, sample(design.fill, "scaleX", time));
    fill.style.transform = `scaleX(${fraction})`;
    progress.style.opacity = String(sample(design.progress, "opacity", time, 1));
    progress.style.transform = `translateY(${(sample(design.progress, "y", time) / design.progress.height) * 100}%)`;
    progress.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
    root.dataset.introTime = time.toFixed(3);
  };
  return { render, resize };
}
