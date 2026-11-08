import Image from "next/image";
import { MediaImage } from "./media-image";
import { WaveSurface } from "../motion/waves/wave-surface";
import { wavePaths, type WaveSource } from "@/lib/motion/wave-paths";
import { designUnit, positionStyle, type DesignBox, type DesignMatrix } from "./artboard";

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
  motion = "none",
  media,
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
  motion?: "hero" | "letter" | "inertia" | "parallax" | "none";
  media?: string;
}) {
  const vb = asset.viewBox;
  const wave = asset.src in wavePaths ? wavePaths[asset.src as WaveSource] : undefined;
  const waveBounds = wave?.viewBox.split(" ").map(Number);
  const AssetImage = media ? MediaImage : Image;
  const vectorProps = vb && {
    src: asset.src,
    alt,
    width: Math.ceil(vb[2]),
    height: Math.ceil(vb[3]),
    loading: eager ? ("eager" as const) : ("lazy" as const),
    decoding: "async" as const,
    style: {
      position: "absolute" as const,
      left: designUnit(vb[0]),
      top: designUnit(vb[1]),
      width: designUnit(vb[2]),
      height: designUnit(vb[3]),
      maxWidth: "none",
    },
  };
  // Exported SVG bounds include the outside stroke; preserve the original local coordinate space.
  return (
    <span
      data-motion={motion === "none" ? undefined : motion}
      data-motion-child={motion === "none" ? undefined : true}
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
      {waveBounds ? (
        <WaveSurface
          src={asset.src as WaveSource}
          style={{
            position: "absolute",
            left: designUnit(waveBounds[0]),
            top: designUnit(waveBounds[1]),
            width: designUnit(waveBounds[2]),
            height: designUnit(waveBounds[3]),
            maxWidth: "none",
          }}
        />
      ) : vectorProps ? (
        media ? (
          <MediaImage {...vectorProps} media={media} />
        ) : (
          // SVGs retain fractional Figma bounds. Raster optimization and integer intrinsic sizes would distort this coordinate space.
          // eslint-disable-next-line @next/next/no-img-element
          <img {...vectorProps} alt={alt} />
        )
      ) : (
        <AssetImage
          media={media!}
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
