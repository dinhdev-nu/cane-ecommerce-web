import type { JourneyPoint } from "./journey-flight";

type Cubic = readonly [JourneyPoint, JourneyPoint, JourneyPoint, JourneyPoint];
const mix = (a: JourneyPoint, b: JourneyPoint, t: number): JourneyPoint => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** De Casteljau keeps the final approach on the curve, ending inside Can Tho. */
function approach(curve: Cubic, t: number): Cubic {
  const a = mix(curve[0], curve[1], t);
  const b = mix(curve[1], curve[2], t);
  const c = mix(curve[2], curve[3], t);
  const d = mix(a, b, t);
  return [curve[0], a, d, mix(d, mix(b, c, t), t)];
}

export const journeyRouteStart = { x: 711.24, y: 313.65 };

// Each whole-width sweep has long vertical handles. Curvature continues through
// the middle of the scene; there are no short hairpins attached to straight legs.
// The first return stays below the introductory copy. Vary the depth of each
// following turn so the seven-city route does not repeat a mechanical loop.
const levels = [720, 1220, 1430, 1785, 2140, 2495, 2850, 3205];
const handles = [600, 400, 580, 610, 560, 600, 580, 600];
const sweeps: Cubic[] = Array.from({ length: 7 }, (_, index) => {
  const rightToLeft = index % 2 === 0;
  const y = levels[index];
  const endY = levels[index + 1];
  const fromX = rightToLeft ? 1375 : 145;
  const toX = rightToLeft ? 145 : 1375;
  return [
    { x: fromX, y },
    { x: fromX + 130, y: y + handles[index] },
    { x: toX - 130, y: endY - handles[index + 1] },
    { x: toX, y: endY },
  ];
});

// Place each city on a natural part of its sweep, rather than bending the rail
// around the old image coordinates. The same anchors drive layout and arrivals.
const arrivals = [0.22, 0.33, 0.25, 0.35, 0.27, 0.31, 0.34];
export const journeyRouteAnchors = sweeps.map(
  (curve, index) => approach(curve, arrivals[index])[3],
);

const command = ([, a, b, end]: Cubic) => `C${a.x} ${a.y} ${b.x} ${b.y} ${end.x} ${end.y}`;

export const journeyDesktopRoute = [
  `M${journeyRouteStart.x} ${journeyRouteStart.y}`,
  // The entry shares the first sweep's tangent at the right-hand turn.
  "C1100 290 1323 480 1375 720",
  ...sweeps.slice(0, -1).map(command),
  command(approach(sweeps[6], arrivals[6])),
].join(" ");
