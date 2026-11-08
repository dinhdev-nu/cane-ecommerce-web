import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { designUnit, type DesignMatrix } from "@/components/storefront/ui/artboard";
import type { ClassicProduct } from "./classic-products";
import styles from "./classics-badge.module.css";

/** The text and padding size the badge; artwork fills that same surface. */
export function ClassicsBadge({
  children,
  artwork,
  className = "",
  position,
  matrix,
  motion = "none",
}: {
  children: string;
  artwork?: ClassicProduct["stickerAsset"];
  className?: string;
  position?: readonly [number, number];
  matrix?: DesignMatrix;
  motion?: "lines" | "none";
}) {
  return (
    <span
      className={`${styles.badge} ${artwork ? styles.sticker : styles.new} ${className}`}
      style={
        position
          ? {
              position: "absolute",
              left: designUnit(position[0]),
              top: designUnit(position[1]),
              ...(matrix
                ? {
                    transform: `matrix(${matrix.join(",")},0,0)`,
                    transformOrigin: "0 0",
                  }
                : {}),
            }
          : undefined
      }
    >
      <span className={styles.surface}>
        {artwork && <ResponsiveArtwork asset={artwork} className={styles.background} />}
        <span className={styles.label} data-motion={motion === "none" ? undefined : motion}>
          {children}
        </span>
      </span>
    </span>
  );
}
