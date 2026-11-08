import type { MotionTrack } from "./keyframe-track";

type ContactFrame = {
  matrix: readonly number[];
  tracks: Partial<Record<"opacity", MotionTrack>>;
};

/** HOLD visibility selects a pose; all geometry still comes from that source frame. */
export function getIntroContactFrame<T extends ContactFrame>(states: readonly T[], time: number) {
  return states.find((state) => {
    const track = state.tracks.opacity;
    if (!track?.length) return true;
    for (let index = track.length - 1; index >= 0; index--) {
      if (time >= track[index][0]) return track[index][1] > 0;
    }
    return track[0][1] > 0;
  });
}

/** Source PNG frames include transparent padding. Place the SVG in the original product box. */
export function getIntroContactInset(frame: ContactFrame) {
  const [a, b, c, d, x, y] = frame.matrix;
  const determinant = a * d - b * c;
  return [(c * y - d * x) / determinant, (b * x - a * y) / determinant] as const;
}
