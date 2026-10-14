import { initialIntroDesign as design } from "@/lib/motion/intro-data";
import type { IntroFrame } from "@/lib/motion/intro-config";
import { sampleMotionTrack } from "@/lib/motion/keyframe-track";
import { getIntroContactFrame, getIntroContactInset } from "@/lib/motion/intro-contact";
import { getIntroFrameMatrix } from "@/lib/motion/intro-transform";
import { createIntroContactBlend, getIntroJellyMatrix } from "@/lib/motion/intro-jelly";

export function createIntroRenderer(root: HTMLElement) {
  const frames = [design.cluster, design.status, ...design.products,
    ...design.confetti, ...design.captions];
  const targets = new Map([...root.querySelectorAll<HTMLElement | SVGElement>("[data-intro-node]")]
    .map(element => [element.dataset.introNode, element]));
  const sample = (frame: IntroFrame, property: keyof IntroFrame["tracks"], time: number, fallback = 0) =>
    sampleMotionTrack(frame.tracks[property], time, design.easings, fallback);
  const progress = root.querySelector<HTMLElement>("[data-intro-progress]")!;
  const fill = root.querySelector<HTMLElement>("[data-intro-progress-fill]")!;
  const attributes = new WeakMap<Element, Record<string,string>>();
  const setAttribute = (element: HTMLElement | SVGElement, name: "opacity" | "transform", value: string) => {
    const previous = attributes.get(element) ?? {};
    if (previous[name] === value) return;
    if (element instanceof SVGElement) element.setAttribute(name, value);
    else element.style[name] = value;
    previous[name] = value;
    attributes.set(element, previous);
  };
  const contacts = design.products.map(product => ({ product,
    element: root.querySelector<HTMLElement>(`[data-intro-contact="${product.id}"]`)!,
    // Contact padding is static source geometry, not a per-frame calculation.
    insets: new Map(product.states.map(state => [state, getIntroContactInset(state)])),
    blend: createIntroContactBlend(product.states),
  }));
  const matrix = (frame: IntroFrame, time: number, inset?: readonly number[]) =>
    getIntroFrameMatrix(frame, {
      x: sample(frame,"x",time), y: sample(frame,"y",time), rotation: sample(frame,"rotation",time),
      scaleX: sample(frame,"scaleX",time,1), scaleY: sample(frame,"scaleY",time,1),
    }, inset);
  return (time: number, options = { waiting: 0, holdBlend: 0, ready: true }) => {
    for (const frame of frames) {
      const element = targets.get(frame.id);
      if (!element) continue;
      const opacity = sample(frame, "opacity", time, 1);
      setAttribute(element, "opacity", String(opacity));
      if (opacity <= 0) continue;
      const values = matrix(frame, time);
      if (frame === design.cluster && options.waiting > 0) {
        values[5] -= 1.6 * (1 - Math.cos(options.waiting * Math.PI * 2 / 1.6))
          * (1 - Math.exp(-options.waiting * 4)) * options.holdBlend;
      }
      setAttribute(element, "transform", `matrix(${values.join(",")})`);
    }
    for (const {product,element,insets,blend} of contacts) {
      if (sample(product,"opacity",time,1) <= 0) continue;
      const contact = getIntroContactFrame(product.states, time);
      if (!contact) continue;
      const pose = blend(time);
      const from = matrix(pose.from,time,insets.get(pose.from));
      const to = pose.mix > 0 ? matrix(pose.to,time,insets.get(pose.to)) : from;
      const values = getIntroJellyMatrix(from,to,pose.mix,product.width,product.height);
      setAttribute(element, "transform", `matrix(${values.join(",")})`);
    }
    const fraction = Math.min(options.ready ? 1 : 0.94, sample(design.fill, "scaleX", time));
    fill.style.transform = `scaleX(${fraction})`;
    progress.style.opacity = String(sample(design.progress, "opacity", time, 1));
    progress.style.transform = `translateY(${sample(design.progress, "y", time) / design.progress.height * 100}%)`;
    progress.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
    root.dataset.introTime = time.toFixed(3);
  };
}
