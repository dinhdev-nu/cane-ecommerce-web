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
  duration: 3.6,
  dropEnd: 2.24,
  sourceDropEnd: 2.52,
  exit: 2.5,
  liftDuration: 0.75,
  curtainSides: 0.68,
  curtainCenter: 0.9,
  curtainStagger: 0.1,
  assetTimeout: 2500,
  pageAssetTimeout: 6000,
  failOpen: 10000,
} as const;

