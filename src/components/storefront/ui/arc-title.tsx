import { positionStyle, type DesignBox } from "./artboard";
type Glyph = readonly [
  character: string,
  x: number,
  y: number,
  rotation: number,
];
/** Authored glyph positions, with the existing per-glyph reveal kept separate. */
export function ArcTitle({
  box,
  glyphs,
  fontSize = 200,
}: {
  box: DesignBox;
  glyphs: readonly Glyph[];
  fontSize?: number;
}) {
  // The authored y is a baseline. Measure the visible font area rather than a
  // 24-unit baseline strip, so layout and viewport reveals see the same bounds.
  const ascent = fontSize * 0.8;
  const height = fontSize * 0.9;
  const bounds: DesignBox = [box[0], box[1] - ascent, box[2], height];
  return (
    <svg
      data-motion="arc"
      aria-hidden
      style={{ ...positionStyle(bounds), overflow: "visible" }}
      viewBox={`0 ${-ascent} ${box[2]} ${height}`}
    >
      <g
        fontFamily="var(--font-mouse-memoirs)"
        fontSize={fontSize}
        fill="#fff5df"
      >
        {glyphs.map(([char, x, y, rotation], index) => (
          <g key={index} data-pop-glyph><text
            x={x}
            y={y}
            transform={`rotate(${(-rotation * 180) / Math.PI} ${x} ${y})`}
          >
            {char}
          </text></g>
        ))}
      </g>
    </svg>
  );
}
