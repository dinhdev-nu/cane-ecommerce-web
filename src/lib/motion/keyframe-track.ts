export type MotionEase = "linear" | "hold" | readonly number[];
export type MotionTrack = readonly (readonly number[])[];

/** Figma stores the easing on the destination keyframe, including HOLD. */
export function sampleMotionTrack(
  track: MotionTrack | undefined,
  time: number,
  easings: readonly MotionEase[],
  fallback = 0,
): number {
  if (!track?.length) return fallback;
  if (time <= track[0][0]) return track[0][1];
  if (time >= track[track.length - 1][0]) return track[track.length - 1][1];
  let low = 0,
    high = track.length - 1;
  while (high - low > 1) {
    const mid = (low + high) >>> 1;
    if (track[mid][0] <= time) low = mid;
    else high = mid;
  }
  const start = track[low],
    end = track[high];
  const ease = easings[end[2]];
  if (ease === "hold") return start[1];
  const progress = (time - start[0]) / (end[0] - start[0]);
  const fraction = typeof ease === "string" ? progress : cubicBezierProgress(progress, ease);
  return start[1] + (end[1] - start[1]) * fraction;
}

function cubicBezierProgress(progress: number, points: readonly number[]) {
  const [x1, y1, x2, y2] = points;
  const curve = (t: number, a: number, b: number) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  let low = 0,
    high = 1;
  for (let i = 0; i < 22; i++) {
    const mid = (low + high) / 2;
    if (curve(mid, x1, x2) < progress) low = mid;
    else high = mid;
  }
  return curve((low + high) / 2, y1, y2);
}
