import type { CSSProperties } from "react";
import {
  designUnit,
  positionStyle,
  type DesignBox,
  type DesignMatrix,
} from "./artboard";
import styles from "./design-text.module.css";

const fonts = {
  mouse: "var(--font-mouse-memoirs)",
  modak: "var(--font-modak)",
  barlow: "var(--font-barlow-condensed)",
  lilita: "var(--font-lilita-one)",
  chewy: "var(--font-chewy)",
  brush: "var(--font-caveat-brush)",
} as const;
export function DesignText({
  children,
  box,
  matrix,
  font = "mouse",
  size,
  lineHeight,
  tracking = 0,
  weight = 400,
  color = "var(--cane-color-green)",
  outline,
  outlineWidth = 0,
  align = "left",
  as: Tag = "p",
  className = "",
  motion,
}: {
  children: string;
  box: DesignBox;
  matrix?: DesignMatrix;
  font?: keyof typeof fonts;
  size: number;
  lineHeight: number;
  tracking?: number;
  weight?: number;
  color?: string;
  outline?: string;
  outlineWidth?: number;
  align?: CSSProperties["textAlign"];
  as?: "p" | "h1" | "h2" | "h3" | "span";
  className?: string;
  motion?: "pop" | "chars" | "lines" | "none";
}) {
  return (
    <Tag
      className={`${styles.text} ${className}`}
      style={{
        ...positionStyle(box, matrix),
        fontFamily: `${fonts[font]}, var(--font-barlow-condensed), sans-serif`,
        fontSize: designUnit(size),
        lineHeight: designUnit(lineHeight),
        letterSpacing: designUnit(tracking),
        fontWeight: weight,
        color,
        textAlign: align,
        WebkitTextStroke: outline
          ? `${designUnit(outlineWidth * 2)} ${outline}`
          : undefined,
      }}
    >
      <span
        className={styles.content}
        data-motion={
          motion === "none"
            ? undefined
            : (motion ?? (size >= 90 || outline ? "pop" : "lines"))
        }
      >
        {children}
      </span>
    </Tag>
  );
}
