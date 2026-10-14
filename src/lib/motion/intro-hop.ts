const neutral = { y: 0, scaleX: 1, scaleY: 1, rotation: 0 };
const smooth = (p: number) => p * p * p * (p * (p * 6 - 15) + 10);

/** A small shared lift, landing and soft rebound, separate from the upward exit. */
export function getIntroHopPose(time: number, start: number, end: number) {
  if (time <= start || time >= end) return neutral;
  const p = (time - start) / (end - start);
  let lift: number;
  if (p < 0.44) lift = smooth(p / 0.44);
  else if (p < 0.8) lift = 1 - smooth((p - 0.44) / 0.36);
  else if (p < 0.9) lift = 0.07 * smooth((p - 0.8) / 0.1);
  else lift = 0.07 * (1 - smooth((p - 0.9) / 0.1));
  const contact = Math.abs(p - 0.8) < 0.1
    ? (1 + Math.cos((p - 0.8) / 0.1 * Math.PI)) / 2 : 0;
  const scaleY = 1 + 0.03 * lift - 0.018 * contact;
  return {
    y: -52 * lift,
    // Preserve area and use a bottom pivot so the landing does not slide.
    scaleX: 1 / scaleY,
    scaleY,
    rotation: 0.75 * lift,
  };
}
