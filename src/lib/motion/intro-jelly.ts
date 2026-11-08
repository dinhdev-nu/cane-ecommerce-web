type ContactPose = { tracks: { opacity?: readonly (readonly number[])[] } };

/** Blend only around HOLD pose switches; keep the source impact timings. */
export function createIntroContactBlend<T extends ContactPose>(states: readonly T[]) {
  const active = (time: number) =>
    states.find((state) => {
      const track = state.tracks.opacity;
      if (!track?.length) return true;
      for (let index = track.length - 1; index >= 0; index--) {
        if (time >= track[index][0]) return track[index][1] > 0;
      }
      return track[0][1] > 0;
    })!;
  const times = [
    ...new Set(states.flatMap((state) => state.tracks.opacity?.map((key) => key[0]) ?? [])),
  ].sort((a, b) => a - b);
  const changes = times
    .flatMap((time) => {
      const from = active(time - 1e-7),
        to = active(time);
      return from && to && from !== to ? [{ time, from, to }] : [];
    })
    .map((change, index, all) => ({
      ...change,
      halfWindow: Math.min(
        0.028,
        (change.time - (all[index - 1]?.time ?? -Infinity)) * 0.4,
        ((all[index + 1]?.time ?? Infinity) - change.time) * 0.4,
      ),
    }));
  return (time: number) => {
    const change = changes.find((change) => Math.abs(time - change.time) < change.halfWindow);
    if (!change) return { from: active(time), to: active(time), mix: 0 };
    const p = (time - change.time + change.halfWindow) / (2 * change.halfWindow);
    return { from: change.from, to: change.to, mix: p * p * (3 - 2 * p) };
  };
}

/** Preserve volume and the existing bottom contact point as the SVG squashes. */
export function getIntroJellyMatrix(
  from: readonly number[],
  to: readonly number[],
  mix: number,
  width: number,
  height: number,
) {
  const matrix = from.map((value, index) => value + (to[index] - value) * mix);
  const [a, b, c, d, x, y] = matrix;
  const scaleX = Math.hypot(a, b);
  const determinant = a * d - b * c;
  if (scaleX < 1e-6 || determinant <= 0) return matrix;
  const angle = Math.atan2(b, a);
  // A small elastic accent, with a bounded squash, rather than inflating the artwork.
  const scaleY = Math.max(
    0.88,
    Math.min(1.13, (determinant / scaleX / Math.sqrt(determinant)) ** 1.06),
  );
  const ma = Math.cos(angle) / scaleY,
    mb = Math.sin(angle) / scaleY;
  const mc = -Math.sin(angle) * scaleY,
    md = Math.cos(angle) * scaleY;
  const anchorX = width / 2,
    anchorY = height;
  return [
    ma,
    mb,
    mc,
    md,
    x + (a - ma) * anchorX + (c - mc) * anchorY,
    y + (b - mb) * anchorX + (d - md) * anchorY,
  ];
}
