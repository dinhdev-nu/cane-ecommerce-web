import { positionStyle, type DesignBox } from "./artboard";
type Glyph = readonly [
  character: string,
  x: number,
  y: number,
  rotation: number,
];
/** Figma's editable arch uses per-glyph placement along a curved baseline. */
export function ArcTitle({
  box,
  glyphs,
}: {
  box: DesignBox;
  glyphs: readonly Glyph[];
}) {
  return (
    <svg
      data-motion="arc"
      aria-hidden
      style={{ ...positionStyle(box), overflow: "visible" }}
      viewBox={`0 0 ${box[2]} ${box[3]}`}
    >
      <g
        fontFamily="var(--font-mouse-memoirs)"
        fontSize="200"
        fill="#fff5df"
        stroke="#fff5df"
        strokeWidth="4.4"
        paintOrder="stroke fill"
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
