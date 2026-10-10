import { MobileFreshlyPressed } from "./mobile-freshly-pressed";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { DesignShape } from "@/components/storefront/ui/design-shape";
import { ArcTitle } from "@/components/storefront/ui/arc-title";
import { AnimatedEyes } from "@/components/storefront/motion/eyes/animated-eyes";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 259:41. Art is positioned in this section's local space.
export function FreshlyPressedSection() {
  return (
    <div id="fresh">
      <Artboard height={1100} label="Freshly pressed" className={styles.fresh}>
        <Artwork
          asset={a["decorations"]["freshly-pressed-background"]}
          box={[0, 0, 1520.8, 1171.1115]}
        />
        <DesignShape
          box={[588.5339, 137.1946, 360, 52]}
          matrix={[0.9962, -0.0872, 0.1014, 0.9948]}
          color="#7dfc85"
          radius={17}
        />
        <DesignText
          box={[625.5033, 139.9825, 287, 38]}
          matrix={[0.9962, -0.0872, 0.1014, 0.9948]}
          font="barlow"
          size={32}
          lineHeight={38}
          tracking={0.5}
          weight={800}
          color="#041a11"
          align="center"
        >
          {"GOODNESS IN EVERY SIP"}
        </DesignText>
        <ArcTitle
          box={[431, 356.01, 657, 24]}
          glyphs={[
            ["S", 1.2145, 23.8281, 0.131],
            ["W", 63.3322, 15.6453, 0.094],
            ["E", 169.4536, 5.6436, 0.0568],
            ["E", 231.8116, 2.0985, 0.0291],
            ["T", 294.2437, 0.2818, 0.0024],
            [" ", 352.4058, 0.14, -0.0183],
            ["T", 386.7357, 0.7671, -0.0392],
            ["H", 446.2192, 3.1003, -0.0707],
            ["A", 529.1705, 8.9723, -0.1044],
            ["T", 599.2523, 16.3179, -0.1321],
          ]}
        />
        <ArcTitle
          box={[438, 532.01, 657, 24]}
          glyphs={[
            ["F", 8.3697, 22.8152, 0.1286],
            ["E", 67.6014, 15.1579, 0.1019],
            ["E", 129.7363, 8.8068, 0.0744],
            ["L", 192.0221, 4.1639, 0.047],
            ["S", 253.4363, 1.2743, 0.0194],
            [" ", 316.0783, 0.0567, -0.002],
            ["G", 351.5855, 0.1287, -0.0256],
            ["O", 419.4902, 1.8643, -0.0579],
            ["O", 498.4157, 6.4398, -0.0927],
            ["D", 577.1345, 13.7579, -0.126],
          ]}
        />
        <Artwork
          asset={a["images"]["freshly-pressed-mascot"]}
          box={[279.9996, 492.01, 960, 640]}
        />
        <DesignText
          box={[47.9732, 819.2327, 278, 96]}
          matrix={[0.9976, -0.0698, 0.0698, 0.9976]}
          font="brush"
          size={45}
          lineHeight={48}
          color="#fff5df"
          align="center"
        >
          {"ONE CANE\nMANY GOODNESS"}
        </DesignText>
        <DesignText
          box={[1257.4574, 818.7793, 235, 96]}
          matrix={[0.9976, -0.0698, 0.0698, 0.9976]}
          font="brush"
          size={44}
          lineHeight={48}
          color="#fff5df"
          align="center"
        >
          {"CLEAN SYRUP\nSWEET TREATS"}
        </DesignText>
        <Artwork
          asset={a["decorations"]["freshly-pressed-underline"]}
          box={[113, 945, 155, 29]}
        />
        <Artwork
          asset={a["decorations"]["freshly-pressed-underline"]}
          box={[1300, 935, 155, 29]}
        />
        <Artwork
          asset={a["decorations"]["freshly-pressed-hand-left"]}
          box={[583, 766, 121.6808, 140.7605]}
          matrix={[0.9781, -0.2079, 0.2079, 0.9781]}
        />
        <Artwork
          asset={a["decorations"]["freshly-pressed-hand-right"]}
          box={[855, 746, 123.2116, 140.3737]}
          matrix={[0.9781, 0.2079, -0.2079, 0.9781]}
        />
        <AnimatedEyes box={[0, 0, 1520.8, 1235]} />
        <Artwork
          asset={a["images"]["cane-left"]}
          box={[-191.3518, -122.99, 666.6667, 1000]}
          matrix={[0.9848, 0.1736, -0.1736, 0.9848]}
          fit="cover"
        />
        <Artwork
          asset={a["images"]["cane-right"]}
          box={[1082, 29.739, 562.799, 1000]}
          matrix={[0.9848, -0.1736, 0.1736, 0.9848]}
          fit="cover"
        />
        <h2 className="sr-only">Sweet that feels good</h2>
      </Artboard>
      <MobileFreshlyPressed />
    </div>
  );
}
