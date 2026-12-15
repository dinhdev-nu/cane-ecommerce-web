import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import styles from "./mobile-freshly-pressed.module.css";
// Original curved glyph placement, scaled to the current 230.4-unit type size.
// Wide and compact layouts share the same curve and per-glyph reveal wrappers.
const englishPositions = [
  [
    [1.4, 27.45, 0.131],
    [72.96, 18.02, 0.094],
    [195.21, 6.5, 0.0568],
    [267.05, 2.42, 0.0291],
    [338.97, 0.32, 0.0024],
    [405.97, 0.16, -0.0183],
    [445.52, 0.88, -0.0392],
    [514.04, 3.57, -0.0707],
    [609.6, 10.34, -0.1044],
    [690.34, 18.8, -0.1321],
  ],
  [
    [9.64, 26.28, 0.1286],
    [77.88, 17.46, 0.1019],
    [149.46, 10.15, 0.0744],
    [221.21, 4.8, 0.047],
    [291.96, 1.47, 0.0194],
    [364.12, 0.07, -0.002],
    [405.03, 0.15, -0.0256],
    [483.25, 2.15, -0.0579],
    [574.17, 7.42, -0.0927],
    [664.86, 15.85, -0.126],
  ],
] as const;
// The English positions follow the advance of each letter in SWEET THAT / FEELS GOOD.
// Vietnamese has different advances and needs extra clearance for vowel marks.
const vietnamesePositions = [
  [22, 121, 203, 294, 362, 401, 500, 578, 662],
  [39, 163, 247, 315, 355, 426, 510, 609],
].map((row) =>
  row.map((x) => {
    const dx = x - 378.5;
    return [x, (dx * dx) / 5350, -Math.atan(dx / 2675)] as const;
  }),
);

export function freshTitleRows(locale: Locale) {
  const words = homeCopy[locale].fresh.heading.toUpperCase().split(" ");
  const lines = [words.slice(0, 2).join(" "), words.slice(2).join(" ")];
  const positions = locale === "vi" ? vietnamesePositions : englishPositions;
  return positions.map((row, line) =>
    row.map(([x, y, rotation], index) => [lines[line][index], x, y, rotation] as const),
  );
}

export function FreshlyPressedHeading({ locale }: { locale: Locale }) {
  return (
    <h2 className={styles.heading} aria-label={homeCopy[locale].fresh.heading}>
      <svg data-motion="arc" className={styles.curvedHeading} viewBox="-48 -10 864 400" aria-hidden>
        <g fontFamily="var(--font-mouse-memoirs)" fontSize="230.4" fill="#fff5df">
          {freshTitleRows(locale).map((row, index) => (
            <g
              key={index}
              transform={`translate(0 ${locale === "vi" ? 136 + index * 222 : 170 + index * 172.8})`}
            >
              {row.map(([char, x, y, rotation], glyph) => (
                <g key={glyph} data-pop-glyph>
                  <text x={x} y={y} transform={`rotate(${(-rotation * 180) / Math.PI} ${x} ${y})`}>
                    {char}
                  </text>
                </g>
              ))}
            </g>
          ))}
        </g>
      </svg>
    </h2>
  );
}
