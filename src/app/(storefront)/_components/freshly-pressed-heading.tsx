import styles from "./mobile-freshly-pressed.module.css";
// Original curved glyph placement, scaled to the current 230.4-unit type size.
// Wide and compact layouts share the same curve and per-glyph reveal wrappers.
export const freshTitleRows = [
  [
    ["S", 1.4, 27.45, 0.131], ["W", 72.96, 18.02, 0.094], ["E", 195.21, 6.5, 0.0568],
    ["E", 267.05, 2.42, 0.0291], ["T", 338.97, 0.32, 0.0024], [" ", 405.97, 0.16, -0.0183],
    ["T", 445.52, 0.88, -0.0392], ["H", 514.04, 3.57, -0.0707], ["A", 609.6, 10.34, -0.1044],
    ["T", 690.34, 18.8, -0.1321],
  ],
  [
    ["F", 9.64, 26.28, 0.1286], ["E", 77.88, 17.46, 0.1019], ["E", 149.46, 10.15, 0.0744],
    ["L", 221.21, 4.8, 0.047], ["S", 291.96, 1.47, 0.0194], [" ", 364.12, 0.07, -0.002],
    ["G", 405.03, 0.15, -0.0256], ["O", 483.25, 2.15, -0.0579], ["O", 574.17, 7.42, -0.0927],
    ["D", 664.86, 15.85, -0.126],
  ],
] as const;
export function FreshlyPressedHeading() {
  return (
    <h2 className={styles.heading} aria-label="Sweet that feels good">
      <svg
        data-motion="arc"
        className={styles.curvedHeading}
        viewBox="-48 -10 864 400"
        aria-hidden
      >
        <g
          fontFamily="var(--font-mouse-memoirs)"
          fontSize="230.4"
          fill="#fff5df"
        >
          {freshTitleRows.map((row, index) => (
            <g key={index} transform={`translate(0 ${170 + index * 172.8})`}>
              {row.map(([char, x, y, rotation], glyph) => (
                <g key={glyph} data-pop-glyph><text
                  x={x}
                  y={y}
                  transform={`rotate(${(-rotation * 180) / Math.PI} ${x} ${y})`}
                >
                  {char}
                </text></g>
              ))}
            </g>
          ))}
        </g>
      </svg>
    </h2>
  );
}
