import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { AutoplayRail } from "@/components/storefront/motion/carousel/autoplay-rail";
import type { DesignBox } from "@/components/storefront/ui/artboard";
import { classicProducts } from "./classic-products";
import styles from "@/styles/storefront/sections.module.css";

const IMAGE_SCALE = 0.9;
const STICKER_DROP = 40;
const lowerSticker = ([x, y, width, height]: DesignBox): DesignBox => [
  x,
  y + STICKER_DROP,
  width,
  height,
];

function Products({ repeated = false }: { repeated?: boolean }) {
  return classicProducts.map((pick) => {
    const [x, y, width, height] = pick.imageBox;
    const imageBox: DesignBox = [
      x + (width * (1 - IMAGE_SCALE)) / 2,
      y + height * (1 - IMAGE_SCALE),
      width * IMAGE_SCALE,
      height * IMAGE_SCALE,
    ];
    return (
      <div className={styles.classicItem} key={pick.id}>
        <Artwork
          asset={pick.stickerAsset}
          box={lowerSticker(pick.stickerBox)}
          matrix={pick.stickerMatrix}
        />
        <DesignText
          box={lowerSticker(pick.stickerTextBox)}
          matrix={pick.stickerMatrix}
          font="chewy"
          size={32}
          lineHeight={29.7143}
          color="#07492f"
          align="center"
          motion={repeated ? "none" : undefined}
        >
          {pick.sticker}
        </DesignText>
        <Artwork asset={pick.image} box={imageBox} />
        <DesignText
          box={[18, 452, 277.76, 62]}
          font="barlow"
          size={28}
          lineHeight={31}
          weight={700}
          color="#114f38"
          align="center"
          motion={repeated ? "none" : undefined}
        >
          {pick.name}
        </DesignText>
      </div>
    );
  });
}

export function DesktopClassicsCarousel() {
  return (
    <div className={styles.classicRail}>
      <AutoplayRail
        className={styles.classicCarousel}
        groupClassName={styles.classicGroup}
        repeated={<Products repeated />}
      >
        <Products />
      </AutoplayRail>
    </div>
  );
}
