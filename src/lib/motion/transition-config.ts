import { storefrontPathname } from "@/lib/storefront-locale";
import { storefrontRoutes } from "@/constants/storefront-navigation";

/** CRAV's three-wave timing, adapted to the Cane palette. */
export const pageTransitionTiming = {
  coverCenter: 0.65,
  coverSides: 0.85,
  revealSides: 0.75,
  revealCenter: 1.05,
  stagger: 0.1,
  labelEnter: 0.5,
  labelExit: 0.4,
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
