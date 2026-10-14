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
  status: IntroFrame;
  captions: (IntroFrame & { text: string; fontSize: number; letterSpacing: number })[];
  progress: IntroFrame;
  fill: IntroFrame;
};

/** Small SSR schema, generated with the tracks by the Figma importer. */
export const initialIntroMarkup = markup;
export const initialIntroViewport = {
  compositionScale: 0.85,
  originX: 768,
  originY: 244.64,
  dropDistance: 800,
  exitDistance: 1000,
} as const;
// Preserve CRAV's exit/curtain proportions within Cane's shorter document intro.
const revealScale = (3.6 - 2.84) / (1.1 + 2 * 0.12);
export const initialIntroTiming = {
  duration: 3.6,
  dropEnd: 2.24,
  sourceDropEnd: 2.52,
  hopStart: 2.34,
  sourceSettled: 2.86,
  exit: 2.84,
  liftDuration: 0.75 * revealScale,
  sourceLiftDuration: 0.75,
  curtainSides: 0.8 * revealScale,
  curtainCenter: 1.1 * revealScale,
  curtainStagger: 0.12 * revealScale,
  assetTimeout: 2500,
  pageAssetTimeout: 6000,
  failOpen: 10000,
} as const;

