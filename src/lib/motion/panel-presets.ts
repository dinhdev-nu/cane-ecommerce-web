/** Measured CRAV motion; geometry and colors belong to CANE CSS. */
export const panelMotionPresets = {
  menu: {
    scale: 0.3,
    y: 0,
    origin: "100% 0%",
    enter: 0.55,
    delay: 0.24,
    exit: 0.45,
    enterEase: "back.out(2.1)",
    exitEase: "back.in(2.4)",
  },
  cart: {
    scale: 0.96,
    y: 14,
    origin: "100% 100%",
    enter: 0.4,
    delay: 0,
    exit: 0.3,
    enterEase: "back.out(2.1)",
    exitEase: "power2.in",
  },
  checkout: {
    scale: 0.9,
    y: 36,
    origin: "50% 50%",
    enter: 0.6,
    delay: 0.04,
    exit: 0.45,
    enterEase: "back.out(2.6)",
    exitEase: "back.in(2.6)",
  },
} as const;
export type PanelMotionVariant = keyof typeof panelMotionPresets;
