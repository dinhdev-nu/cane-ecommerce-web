import Image from "next/image";
import type { CSSProperties } from "react";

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
  sizes = "(min-width: 1025px) 1px, 90vw",
}: {
  asset: Asset;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
  sizes?: string;
}) {
  const width = Math.ceil(asset.width ?? asset.viewBox?.[2] ?? 1);
  const height = Math.ceil(asset.height ?? asset.viewBox?.[3] ?? 1);
  return (
    <Image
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
