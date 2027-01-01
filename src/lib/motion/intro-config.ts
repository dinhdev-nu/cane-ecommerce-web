import type { MotionEase, MotionTrack } from "./keyframe-track";

export type IntroFrame = {
  id: string;
  width: number;
  height: number;
  matrix: number[];
  tracks: Partial<Record<"x" | "y" | "rotation" | "scaleX" | "scaleY" | "opacity", MotionTrack>>;
};
export type IntroDesign = {
  width: number;
  height: number;
  duration: number;
  exit: number;
  easings: MotionEase[];
  cluster: IntroFrame;
  products: (IntroFrame & { states: IntroFrame[] })[];
  fill: IntroFrame;
};

export const initialIntroViewport = {
  compositionScale: 0.85,
  originX: 768,
  originY: 244.64,
  dropDistance: 800,
  exitDistance: 1000,
} as const;
const hopStart = 1.75;
const exit = hopStart + 0.45;
const duration = exit + 0.8;
const revealScale = (duration - exit) / (1.1 + 2 * 0.12);
export const initialIntroTiming = {
  duration,
  dropEnd: 1.65,
  sourceDropEnd: 2.52,
  captionChange: 1.55,
  hopStart,
  sourceSettled: 2.86,
  exit,
  entrance: duration - 0.45,
  liftDuration: 0.75 * revealScale,
  sourceLiftDuration: 0.75,
  reveal: { sides: 0.8 * revealScale, center: 1.1 * revealScale, stagger: 0.12 * revealScale },
  assetTimeout: 2500,
  pageAssetTimeout: 6000,
  failOpen: 10000,
} as const;
