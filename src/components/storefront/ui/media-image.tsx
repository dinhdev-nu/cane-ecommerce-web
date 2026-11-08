import { getImageProps, type ImageProps } from "next/image";

const transparentPixel = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

/** CSS-hidden layouts must not fetch their eager artwork. The browser reselects on resize. */
export function MediaImage({ media, ...image }: ImageProps & { media: string }) {
  const {
    props: { src, srcSet, sizes, ...props },
  } = getImageProps(image);
  return (
    <picture style={{ display: "contents" }}>
      <source media={media} srcSet={srcSet ?? src} sizes={sizes} />
      {/* Keep srcSet off the fallback: React's eager preload would fetch the hidden layout. */}
      <img {...props} src={transparentPixel} alt={image.alt} />
    </picture>
  );
}
