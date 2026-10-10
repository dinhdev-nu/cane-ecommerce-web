import Image from "next/image";
import {
  designUnit,
  positionStyle,
  type DesignBox,
  type DesignMatrix,
} from "./artboard";

type ArtworkAsset = {
  src: string;
  width?: number;
  height?: number;
  viewBox?: readonly number[];
};
export function Artwork({
  asset,
  box,
  matrix,
  fit = "contain",
  opacity,
  alt = "",
  eager = false,
  className,
  radius = 0,
  sizes,
}: {
  asset: ArtworkAsset;
  box: DesignBox;
  matrix?: DesignMatrix;
  fit?: "contain" | "cover" | "fill";
  opacity?: number;
  alt?: string;
  eager?: boolean;
  className?: string;
  radius?: number;
  sizes?: string;
}) {
  const vb = asset.viewBox;
  // Exported SVG bounds include the outside stroke; preserve the original local coordinate space.
  return (
    <span
      className={className}
      style={{
        ...positionStyle(box, matrix),
        opacity,
        pointerEvents: "none",
        borderRadius: designUnit(radius),
        overflow: radius ? "hidden" : undefined,
      }}
      aria-hidden={alt ? undefined : true}
    >
      {vb ? (
        // SVGs retain fractional Figma bounds. Raster optimization and integer intrinsic sizes would distort this coordinate space.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={asset.src}
          alt={alt}
          width={Math.ceil(vb[2])}
          height={Math.ceil(vb[3])}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          style={{
            position: "absolute",
            left: designUnit(vb[0]),
            top: designUnit(vb[1]),
            width: designUnit(vb[2]),
            height: designUnit(vb[3]),
            maxWidth: "none",
          }}
        />
      ) : (
        <Image
          src={asset.src}
          alt={alt}
          fill
          sizes={sizes ?? `${Math.ceil((box[2] / 1520.8) * 100)}vw`}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          style={{ objectFit: fit }}
        />
      )}
    </span>
  );
}
