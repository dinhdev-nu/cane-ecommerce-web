import source from "./intro-keyframes.json";
import type { MotionEase, MotionTrack } from "./keyframe-track";

export type IntroFrame = {
  id: string;
  width: number;
  height: number;
  matrix: number[];
  tracks: Partial<Record<"x" | "y" | "rotation" | "scaleX" | "scaleY" | "opacity", MotionTrack>>;
};
type IntroDesign = {
  width: number;
  height: number;
  duration: number;
  exit: number;
  easings: MotionEase[];
  cluster: IntroFrame;
  products: (IntroFrame & { states: (IntroFrame & { asset: string })[] })[];
  confetti: (IntroFrame & { color: string })[];
  status: IntroFrame;
  captions: (IntroFrame & { text: string; fontSize: number; letterSpacing: number })[];
  progress: IntroFrame;
  fill: IntroFrame;
};

/** Exported Figma tracks, kept independently of the document/route lifecycle. */
export const initialIntroDesign = source as unknown as IntroDesign;
export const initialIntroTiming = {
  exit: source.exit,
  curtainSides: 0.8,
  curtainCenter: 1.1,
  curtainStagger: 0.12,
  assetTimeout: 2500,
  failOpen: 10000,
} as const;

