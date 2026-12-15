import type { Locale } from "@/lib/storefront-locale";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { AutoplayRail } from "@/components/storefront/motion/carousel/autoplay-rail";
import type { DesignBox } from "@/components/storefront/ui/artboard";
import { classicProducts } from "./classic-products";
import { ClassicsBadge } from "./classics-badge";
import styles from "@/styles/storefront/sections.module.css";

const IMAGE_SCALE = 0.9;
const STICKER_DROP = 40;

function Products({ locale, repeated = false }: { locale: Locale; repeated?: boolean }) {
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
        <ClassicsBadge
          artwork={pick.stickerAsset}
          position={[pick.stickerBox[0], pick.stickerBox[1] + STICKER_DROP]}
          matrix={pick.stickerMatrix}
          motion={repeated ? "none" : "lines"}
        >
          {pick.sticker[locale]}
        </ClassicsBadge>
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
          {pick.name[locale]}
        </DesignText>
      </div>
    );
  });
}

export function DesktopClassicsCarousel({ locale }: { locale: Locale }) {
  return (
    <div className={styles.classicRail}>
      <AutoplayRail
        className={styles.classicCarousel}
        groupClassName={styles.classicGroup}
        repeated={<Products locale={locale} repeated />}
      >
        <Products locale={locale} />
      </AutoplayRail>
    </div>
  );
}
