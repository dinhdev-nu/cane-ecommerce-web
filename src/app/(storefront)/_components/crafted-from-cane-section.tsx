import { MobileCrafted } from "./mobile-crafted";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 259:99. Art is positioned in this section's local space.
export function CraftedFromCaneSection() {
  return (
    <div id="crafted">
      <Artboard
        height={739.1689}
        label="Crafted from cane"
        className={styles.crafted}
      >
        <Artwork
          asset={a["images"]["press"]}
          box={[0, 0, 1520.8, 797]}
          sizes="(min-width: 64.0625rem) 100vw, 1px"
          fit="cover"
        />
        <Artwork
          asset={a["decorations"]["crafted-top-wave"]}
          box={[0, 0, 1520.8, 139.9767]}
          className={styles.craftedTopWave}
        />
        <Artwork
          asset={a["decorations"]["crafted-bottom-wave"]}
          box={[0, 677, 1520.8, 125.4292]}
          className={styles.craftedBottomWave}
        />
      </Artboard>
      <MobileCrafted />
    </div>
  );
}
