import { storefrontPathname } from "@/lib/storefront-locale";
import { storefrontRoutes } from "@/constants/storefront-navigation";

// Keep the original wave shapes while fitting the new close and open beats.
const coverDuration = 0.8;
const revealDuration = 0.88;
const labelStart = 0.46;
const coverScale = coverDuration / (0.85 + 2 * 0.1);
const revealScale = revealDuration / (1.05 + 2 * 0.1);
export const pageTransitionTiming = {
  cover: { sides: 0.85 * coverScale, center: 0.65 * coverScale, stagger: 0.1 * coverScale },
  reveal: { sides: 0.75 * revealScale, center: 1.05 * revealScale, stagger: 0.1 * revealScale },
  entrance: revealDuration - 0.53,
  labelStart,
  labelEnter: coverDuration - labelStart,
  labelExit: 0.32,
  minimumHoldMs: 320,
  navigationTimeout: 6500,
  contentTimeout: 1600,
} as const;

export type WavePoints = { left: number; right: number; center: number };

export function transitionWavePath(points: WavePoints, edge: "top" | "bottom") {
  const anchor = edge === "top" ? -1 : 101;
  return `M -1 ${anchor} L 101 ${anchor} L 101 ${points.right} Q 50 ${points.center} -1 ${points.left} Z`;
}

export const hiddenTransitionWave = transitionWavePath(
  { left: 101, right: 101, center: 101 },
  "bottom",
);

export function normalizeMotionPathname(pathname: string) {
  return pathname.replace(/\/+$/, "") || "/";
}

export function isStorefrontMotionPath(pathname: string) {
  const path = normalizeMotionPathname(storefrontPathname(pathname));
  return Object.values(storefrontRoutes).some((route) => route === path);
}
