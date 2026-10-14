import markup from "./intro-markup.json";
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
  confetti: (IntroFrame & { color: string })[];
  status: IntroFrame;
  captions: (IntroFrame & { text: string; fontSize: number; letterSpacing: number })[];
  progress: IntroFrame;
  fill: IntroFrame;
};

/** Small SSR schema, generated with the tracks by the Figma importer. */
export const initialIntroMarkup = markup;
export const initialIntroTiming = {
  exit: markup.exit,
  curtainSides: 0.8,
  curtainCenter: 1.1,
  curtainStagger: 0.12,
  assetTimeout: 2500,
  failOpen: 10000,
} as const;

