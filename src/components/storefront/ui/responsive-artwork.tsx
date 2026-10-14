import Image from "next/image";
import { MediaImage } from "./media-image";
import type { CSSProperties } from "react";
import { WaveSurface } from "../motion/waves/wave-surface";
import { wavePaths, type WaveSource } from "@/lib/motion/wave-paths";

type Asset = {
  src: string;
  width?: number;
  height?: number;
  viewBox?: readonly number[];
};

/** Flow artwork keeps the exported aspect ratio, without Figma coordinate overrides. */
export function ResponsiveArtwork({
  asset,
  alt = "",
  className,
  style,
  eager = false,
  sizes = "(min-width: 64.0625rem) 1px, 90vw",
  motion = "none",
  media,
}: {
  asset: Asset;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
  sizes?: string;
  motion?: "hero" | "letter" | "inertia" | "parallax" | "none";
  media?: string;
}) {
  const AssetImage = media ? MediaImage : Image;
  const width = Math.ceil(asset.width ?? asset.viewBox?.[2] ?? 1);
  const height = Math.ceil(asset.height ?? asset.viewBox?.[3] ?? 1);
  if (asset.src in wavePaths)
    return (
      <WaveSurface
        src={asset.src as WaveSource}
        className={className}
        style={style}
      />
    );
  return (
    <AssetImage
      media={media!}
      data-motion={motion === "none" ? undefined : motion}
      src={asset.src}
      width={width}
      height={height}
      alt={alt}
      className={className}
      style={style}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
    />
  );
}
