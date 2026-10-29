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
  size: number | string;
  lineHeight: number | string;
  tracking?: number;
  weight?: number;
  color?: string;
  outline?: string;
  /** Numbers retain Figma's outside-stroke conversion; CSS lengths are literal. */
  outlineWidth?: number | string;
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
        fontSize: typeof size === "number" ? designUnit(size) : size,
        lineHeight: typeof lineHeight === "number" ? designUnit(lineHeight) : lineHeight,
        letterSpacing: designUnit(tracking),
        fontWeight: weight,
        color,
        textAlign: align,
        WebkitTextStroke: outline
          ? `${typeof outlineWidth === "number" ? designUnit(outlineWidth * 2) : outlineWidth} ${outline}`
          : undefined,
      }}
    >
      <span
        className={styles.content}
        data-motion={
          motion === "none"
            ? undefined
            : (motion ?? ((typeof size === "number" && size >= 90) || outline ? "pop" : "lines"))
        }
      >
        {children}
      </span>
    </Tag>
  );
}
