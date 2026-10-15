/** Wave breakpoints follow CRAV; section layouts still switch at Cane's 64.0625rem. */
export function waveScrollSettings(bottom: boolean, mobile: boolean) {
  return {
    // Reduce desktop sag while retaining CRAV's contour motion and timing.
    scale: mobile ? 1.17 : 1.32,
    scrub: mobile ? 0.5 : 1,
    // Clamp protects short Cane heroes: the wave must rest at scroll zero.
    start: `clamp(${bottom ? `bottom ${mobile ? 95 : 80}%` : `top ${mobile ? 90 : 80}%`})`,
    end: `clamp(${bottom ? `top ${mobile ? 15 : 20}%` : `bottom ${mobile ? 10 : 20}%`})`,
  };
}
