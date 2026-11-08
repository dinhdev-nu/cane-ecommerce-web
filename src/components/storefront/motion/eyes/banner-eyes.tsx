import { storefrontAssets as a } from "@/config/storefront/assets";
import { positionStyle } from "@/components/storefront/ui/artboard";
import styles from "./banner-eyes.module.css";

const parts = [
  {
    asset: a.decorations["hero-eye-left"],
    x: 281,
    y: 181,
    width: 43.3088,
    height: 49,
    blink: true,
  },
  {
    asset: a.decorations["hero-eye-right"],
    x: 357,
    y: 178,
    width: 42.8381,
    height: 49,
    blink: true,
  },
  {
    asset: a.decorations["hero-brow-left"],
    x: 276,
    y: 144,
    width: 23.04,
    height: 20.6618,
    blink: false,
  },
  {
    asset: a.decorations["hero-brow-right"],
    x: 349,
    y: 135,
    width: 32.4,
    height: 25.4785,
    blink: false,
  },
] as const;

/** Original eye/brow SVGs, positioned relative to the approved 664 × 567 hero. */
export function BannerEyes({
  mobile = false,
  contained = false,
}: {
  mobile?: boolean;
  contained?: boolean;
}) {
  return (
    <svg
      viewBox={mobile ? "0 0 567 567" : "0 0 664 567"}
      aria-hidden
      className={styles.eyes}
      style={mobile || contained ? undefined : positionStyle([441, 60, 664, 567])}
    >
      {parts.map(({ asset, x, y, width, height, blink }) => (
        <g
          key={asset.src}
          // The square PNG is centered inside the desktop 664 × 567 contain slot.
          transform={`matrix(0.9903 0.1392 -0.1392 0.9903 ${x - (mobile ? 48.5 : 0)} ${y})`}
        >
          <image
            href={asset.src}
            width={width}
            height={height}
            className={blink ? styles.blink : undefined}
          />
        </g>
      ))}
    </svg>
  );
}
