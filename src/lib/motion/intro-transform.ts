type FrameGeometry = { width: number; height: number; matrix: readonly number[] };
type FrameMotion = { x: number; y: number; rotation: number; scaleX: number; scaleY: number };

/** Figma applies motion around the static frame center, before its local matrix. */
export function getIntroFrameMatrix(
  frame: FrameGeometry,
  motion: FrameMotion,
  inset: readonly number[] = [0, 0],
) {
  const [a, b, c, d, x, y] = frame.matrix;
  const cx = x + (a * frame.width) / 2 + (c * frame.height) / 2;
  const cy = y + (b * frame.width) / 2 + (d * frame.height) / 2;
  const cos = Math.cos(motion.rotation),
    sin = Math.sin(motion.rotation);
  const ra = cos * motion.scaleX,
    rb = sin * motion.scaleX;
  const rc = -sin * motion.scaleY,
    rd = cos * motion.scaleY;
  const ma = ra * a + rc * b,
    mb = rb * a + rd * b;
  const mc = ra * c + rc * d,
    md = rb * c + rd * d;
  return [
    ma,
    mb,
    mc,
    md,
    motion.x + cx + ra * (x - cx) + rc * (y - cy) + ma * inset[0] + mc * inset[1],
    motion.y + cy + rb * (x - cx) + rd * (y - cy) + mb * inset[0] + md * inset[1],
  ];
}
