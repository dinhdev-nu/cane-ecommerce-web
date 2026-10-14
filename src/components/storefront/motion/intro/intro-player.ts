import { initialIntroDesign as design } from "@/lib/motion/intro-data";
import type { IntroFrame } from "@/lib/motion/intro-config";
import { sampleMotionTrack } from "@/lib/motion/keyframe-track";
import { getIntroContactFrame, getIntroContactInset } from "@/lib/motion/intro-contact";
import { getIntroFrameMatrix } from "@/lib/motion/intro-transform";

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
  }));
  const transform = (frame: IntroFrame, time: number, inset?: readonly number[]) => {
    const matrix = getIntroFrameMatrix(frame, {
      x: sample(frame,"x",time), y: sample(frame,"y",time), rotation: sample(frame,"rotation",time),
      scaleX: sample(frame,"scaleX",time,1), scaleY: sample(frame,"scaleY",time,1),
    }, inset);
    return `matrix(${matrix.join(",")})`;
  };
  return (time: number) => {
    for (const frame of frames) {
      const element = targets.get(frame.id);
      if (!element) continue;
      const opacity = sample(frame, "opacity", time, 1);
      setAttribute(element, "opacity", String(opacity));
      if (opacity <= 0) continue;
      setAttribute(element, "transform", transform(frame, time));
    }
    for (const {product,element,insets} of contacts) {
      if (sample(product,"opacity",time,1) <= 0) continue;
      const contact = getIntroContactFrame(product.states, time);
      if (!contact) continue;
      setAttribute(element, "transform", transform(contact,time,insets.get(contact)));
    }
    const fraction = sample(design.fill, "scaleX", time);
    fill.style.transform = `scaleX(${fraction})`;
    progress.style.opacity = String(sample(design.progress, "opacity", time, 1));
    progress.style.transform = `translateY(${sample(design.progress, "y", time) / design.progress.height * 100}%)`;
    progress.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
    root.dataset.introTime = time.toFixed(3);
  };
}
