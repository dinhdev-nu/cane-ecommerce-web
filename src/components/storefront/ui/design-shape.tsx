import {
  designUnit,
  positionStyle,
  type DesignBox,
  type DesignMatrix,
} from "./artboard";
export function DesignShape({
  box,
  matrix,
  color,
  radius = 0,
  ellipse = false,
  opacity,
  outline,
  outlineWidth = 0,
}: {
  box: DesignBox;
  matrix?: DesignMatrix;
  color: string;
  radius?: number;
  ellipse?: boolean;
  opacity?: number;
  outline?: string;
  outlineWidth?: number;
}) {
  return (
    <span
      aria-hidden
      style={{
        ...positionStyle(box, matrix),
        background: color,
        borderRadius: ellipse ? "50%" : designUnit(radius),
        opacity,
        border: outline
          ? `${designUnit(outlineWidth)} solid ${outline}`
          : undefined,
        pointerEvents: "none",
      }}
    />
  );
}
