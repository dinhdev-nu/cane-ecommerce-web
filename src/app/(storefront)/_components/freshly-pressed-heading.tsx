import styles from "./mobile-freshly-pressed.module.css";
// Original Figma glyph placement, shared by wide and compact headings.
export const freshTitleRows = [
  [
    ["S", 1.2145, 23.8281, 0.131],
    ["W", 63.3322, 15.6453, 0.094],
    ["E", 169.4536, 5.6436, 0.0568],
    ["E", 231.8116, 2.0985, 0.0291],
    ["T", 294.2437, 0.2818, 0.0024],
    [" ", 352.4058, 0.14, -0.0183],
    ["T", 386.7357, 0.7671, -0.0392],
    ["H", 446.2192, 3.1003, -0.0707],
    ["A", 529.1705, 8.9723, -0.1044],
    ["T", 599.2523, 16.3179, -0.1321],
  ],
  [
    ["F", 8.3697, 22.8152, 0.1286],
    ["E", 67.6014, 15.1579, 0.1019],
    ["E", 129.7363, 8.8068, 0.0744],
    ["L", 192.0221, 4.1639, 0.047],
    ["S", 253.4363, 1.2743, 0.0194],
    [" ", 316.0783, 0.0567, -0.002],
    ["G", 351.5855, 0.1287, -0.0256],
    ["O", 419.4902, 1.8643, -0.0579],
    ["O", 498.4157, 6.4398, -0.0927],
    ["D", 577.1345, 13.7579, -0.126],
  ],
] as const;
export function FreshlyPressedHeading() {
  return (
    <h2 className={styles.heading} aria-label="Sweet that feels good">
      <svg
        data-motion="arc"
        className={styles.curvedHeading}
        viewBox="-10 -10 690 420"
        aria-hidden
      >
        <g
          fontFamily="var(--font-mouse-memoirs)"
          fontSize="200"
          fill="#fff5df"
          stroke="#fff5df"
          strokeWidth="4.4"
          paintOrder="stroke fill"
        >
          {freshTitleRows.map((row, index) => (
            <g key={index} transform={`translate(0 ${170 + index * 176})`}>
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
