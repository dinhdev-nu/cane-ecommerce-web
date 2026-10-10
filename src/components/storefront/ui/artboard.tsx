import type { CSSProperties, ReactNode } from "react";
import styles from "./artboard.module.css";

export const DESIGN_WIDTH = 1520.8;
export type DesignBox = readonly [
  x: number,
  y: number,
  width: number,
  height: number,
];
export type DesignMatrix = readonly [
  a: number,
  b: number,
  c: number,
  d: number,
];
export const designUnit = (value: number) =>
  `${(value / DESIGN_WIDTH) * 100}cqw`;

/** Coordinates are local to the section. Content and controls retain normal DOM semantics. */
export function positionStyle(
  box: DesignBox,
  matrix?: DesignMatrix,
): CSSProperties {
  return {
    position: "absolute",
    left: designUnit(box[0]),
    top: designUnit(box[1]),
    width: designUnit(box[2]),
    height: designUnit(box[3]),
    ...(matrix
      ? { transform: `matrix(${matrix.join(",")},0,0)`, transformOrigin: "0 0" }
      : {}),
  };
}

export function Artboard({
  children,
  height,
  className = "",
  id,
  label,
  background,
}: {
  children: ReactNode;
  height: number;
  className?: string;
  id?: string;
  label?: string;
  background?: string;
}) {
  return (
    <section
      id={id}
      aria-label={label}
      className={`${styles.artboard} ${className}`}
      style={{ aspectRatio: `${DESIGN_WIDTH} / ${height}`, background }}
    >
      {children}
    </section>
  );
}
