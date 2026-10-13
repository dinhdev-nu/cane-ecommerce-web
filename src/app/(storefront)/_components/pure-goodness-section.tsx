import { MobilePureGoodness } from "./mobile-pure-goodness";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 259:249. Art is positioned in this section's local space.
export function PureGoodnessSection() {
  return (
    <div id="pure">
      <Artboard height={956.6409} label="Pure goodness" className={styles.pure}>
        <DesignText
          box={[596.7352, 107.7934, 325, 39]}
          matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
          font="modak"
          size={43}
          lineHeight={38.71}
          color="#1b5b35"
          align="center"
          outline="#ffffff"
          outlineWidth={15.36}
        >
          {"PURE GOODNESS"}
        </DesignText>
        <DesignText
          box={[392.4004, 172.9223, 736, 173]}
          font="mouse"
          size={230.4}
          lineHeight={172.8}
          color="#1b5b35"
          align="center"
          outline="#ffffff"
          outlineWidth={15.36}
        >
          {"EVERY STEM"}
        </DesignText>
        <DesignText
          box={[521.9004, 361.2223, 477, 173]}
          font="mouse"
          size={230.4}
          lineHeight={172.8}
          color="#1b5b35"
          align="center"
          outline="#ffffff"
          outlineWidth={15.36}
        >
          {"FULL OF"}
        </DesignText>
        <DesignText
          box={[485.4004, 549.5223, 550, 173]}
          font="mouse"
          size={230.4}
          lineHeight={172.8}
          color="#1b5b35"
          align="center"
          outline="#ffffff"
          outlineWidth={15.36}
        >
          {"NATURAL"}
        </DesignText>
        <DesignText
          box={[440.9004, 737.8224, 639, 173]}
          font="mouse"
          size={230.4}
          lineHeight={172.8}
          color="#1b5b35"
          align="center"
          outline="#ffffff"
          outlineWidth={15.36}
        >
          {"GOODNESS"}
        </DesignText>
        <Artwork
          asset={a["images"]["take-away-da-nang-product"]}
          motion="parallax"
          box={[1093.4004, 233.1413, 276.48, 243.9]}
        />
        <Artwork
          asset={a["images"]["kumquat"]}
          motion="parallax"
          box={[188.4004, 548.0002, 280, 210]}
        />
        <Artwork
          asset={a["images"]["our-classics-product-02"]}
          motion="parallax"
          box={[1058.4004, 620.4213, 307.2, 175.44]}
        />
        <Artwork
          asset={a["images"]["purple-cane"]}
          motion="parallax"
          box={[223.4004, -25, 330, 247.5]}
        />
        <h2 className="sr-only">Every stem full of natural goodness</h2>
      </Artboard>
      <MobilePureGoodness />
    </div>
  );
}
