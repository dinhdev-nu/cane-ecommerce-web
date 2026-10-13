import { initialIntroDesign as design, type IntroFrame } from "@/lib/motion/intro-config";
import { sampleMotionTrack } from "@/lib/motion/keyframe-track";

export function createIntroRenderer(root: HTMLElement) {
  const frames = [design.cluster, design.status, ...design.products,
    ...design.products.flatMap(product => product.states), ...design.confetti, ...design.captions];
  const targets = new Map([...root.querySelectorAll<SVGElement>("[data-intro-node]")]
    .map(element => [element.dataset.introNode, element]));
  const sample = (frame: IntroFrame, property: keyof IntroFrame["tracks"], time: number, fallback = 0) =>
    sampleMotionTrack(frame.tracks[property], time, design.easings, fallback);
  const progress = root.querySelector<HTMLElement>("[data-intro-progress]")!;
  const fill = root.querySelector<HTMLElement>("[data-intro-progress-fill]")!;
  return (time: number) => {
    for (const frame of frames) {
      const element = targets.get(frame.id);
      if (!element) continue;
      const opacity = sample(frame, "opacity", time, 1);
      element.setAttribute("opacity", String(opacity));
      if (opacity <= 0) continue;
      const [a,b,c,d,x,y] = frame.matrix;
      const cx = x + a * frame.width / 2 + c * frame.height / 2;
      const cy = y + b * frame.width / 2 + d * frame.height / 2;
      element.setAttribute("transform", `translate(${sample(frame,"x",time)} ${sample(frame,"y",time)}) translate(${cx} ${cy}) rotate(${sample(frame,"rotation",time)*180/Math.PI}) scale(${sample(frame,"scaleX",time,1)} ${sample(frame,"scaleY",time,1)}) translate(${-cx} ${-cy}) matrix(${frame.matrix.join(" ")})`);
    }
    const fraction = sample(design.fill, "scaleX", time);
    fill.style.transform = `scaleX(${fraction})`;
    progress.style.opacity = String(sample(design.progress, "opacity", time, 1));
    progress.style.transform = `translateY(${sample(design.progress, "y", time) / design.progress.height * 100}%)`;
    progress.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
    root.dataset.introTime = time.toFixed(3);
  };
}
