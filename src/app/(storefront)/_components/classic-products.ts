import type { Locale } from "@/lib/storefront-locale";
import { storefrontAssets as a } from "@/config/storefront/assets";
import type { DesignBox, DesignMatrix } from "@/components/storefront/ui/artboard";
import type { ProductId } from "@/features/storefront/catalog/types";

// Approved artwork and sticker geometry, local to each 301.76-unit product.
// The rail owns spacing; image scale and text size belong to the presentation.
type ClassicProduct = {
  id: ProductId;
  name: Record<Locale, string>;
  sticker: Record<Locale, string>;
  image: (typeof a.images)[keyof typeof a.images];
  imageBox: DesignBox;
  stickerAsset: (typeof a.decorations)[keyof typeof a.decorations];
  stickerBox: DesignBox;
  stickerTextBox: DesignBox;
  stickerMatrix: DesignMatrix;
};

export const classicProducts: readonly ClassicProduct[] = [
  {
    id: "whole-cane-sugar",
    name: { en: "WHOLE CANE\nSUGAR", vi: "ĐƯỜNG MÍA\nNGUYÊN CHẤT" },
    sticker: { en: "SWEET\nSNACK", vi: "QUÀ\nNGỌT" },
    image: a.images["our-classics-product-02"],
    imageBox: [-2.256, 162.9394, 311.3207, 311.3207],
    stickerAsset: a.decorations["sticker-01"],
    stickerBox: [100.9951, 101.6303, 100.3657, 68.2707],
    stickerTextBox: [110.5511, 103.1773, 82, 60],
    stickerMatrix: [0.9781, -0.2079, 0.2079, 0.9781],
  },
  {
    id: "cane-juice-cup",
    name: { en: "FRESH CANE JUICE\nREADY TO DRINK", vi: "NƯỚC MÍA TƯƠI\nUỐNG LIỀN" },
    sticker: { en: "FRESH\n& COOL", vi: "TƯƠI\n& MÁT" },
    image: a.images["take-away-sa-pa-product"],
    imageBox: [18.3207, 188.7288, 274.5763, 256.9915],
    stickerAsset: a.decorations["sticker-02"],
    stickerBox: [96.7058, 97.6369, 112.4759, 68.2707],
    stickerTextBox: [106.0907, 100.0108, 95, 60],
    stickerMatrix: [0.9925, -0.1219, 0.1219, 0.9925],
  },
  {
    id: "cane-molasses",
    name: { en: "CANE MOLASSES", vi: "MẬT MÍA" },
    sticker: { en: "RICH\nTASTE", vi: "ĐẬM\nVỊ" },
    image: a.images["take-away-ha-noi-product"],
    imageBox: [-2.1172, 183.3608, 314.1026, 262.5916],
    stickerAsset: a.decorations["sticker-03"],
    stickerBox: [110.6034, 95.1793, 85.8093, 68.2707],
    stickerTextBox: [119.9409, 97.7172, 68, 60],
    stickerMatrix: [0.9945, -0.1045, 0.1045, 0.9945],
  },
  {
    id: "cane-tea",
    name: { en: "DRIED CANE / CANE TEA", vi: "MÍA SẤY / TRÀ MÍA" },
    sticker: { en: "NATURAL\n& LIGHT", vi: "THANH\nNHẸ" },
    image: a.images["take-away-can-tho-product"],
    imageBox: [40.1857, 171.9352, 232.9734, 291.1129],
    stickerAsset: a.decorations["sticker-04"],
    stickerBox: [86.7069, 94.1316, 136.8569, 68.2707],
    stickerTextBox: [95.9053, 97.1544, 119, 60],
    stickerMatrix: [0.9986, -0.0523, 0.0523, 0.9986],
  },
  {
    id: "cane-juice-bottle",
    name: { en: "CANE JUICE", vi: "NƯỚC MÍA" },
    sticker: { en: "FRESH", vi: "TƯƠI" },
    image: a.images["our-classics-product-03"],
    imageBox: [79.1796, 174.2052, 159.8166, 283.9674],
    stickerAsset: a.decorations["sticker-05"],
    stickerBox: [108.3763, 116.2113, 90.3808, 37.5564],
    stickerTextBox: [117.9496, 117.5932, 73, 30],
    stickerMatrix: [0.9744, -0.225, 0.225, 0.9744],
  },
  {
    id: "cane-candy",
    name: { en: "CANE CANDY", vi: "KẸO MÍA" },
    sticker: { en: "SWEET\nCANDY", vi: "KẸO\nNGỌT" },
    image: a.images["our-classics-product-01"],
    imageBox: [38.8187, 168.2519, 232.3944, 290.3894],
    stickerAsset: a.decorations["sticker-06"],
    stickerBox: [101.6686, 97.0275, 102.4133, 68.2707],
    stickerTextBox: [111.0535, 99.4015, 85, 60],
    stickerMatrix: [0.9925, -0.1219, 0.1219, 0.9925],
  },
  {
    id: "cane-vinegar",
    name: { en: "CANE VINEGAR", vi: "GIẤM MÍA" },
    sticker: { en: "TANGY\nFRESH", vi: "CHUA\nTHANH" },
    image: a.images["our-classics-product-04"],
    imageBox: [75.6605, 174.8853, 168.6935, 281.2717],
    stickerAsset: a.decorations["sticker-07"],
    stickerBox: [103.6537, 96.7838, 98.7617, 68.2707],
    stickerTextBox: [113.0386, 99.1578, 81, 60],
    stickerMatrix: [0.9925, -0.1219, 0.1219, 0.9925],
  },
  {
    id: "cane-syrup",
    name: { en: "CANE SYRUP", vi: "SIRO MÍA" },
    sticker: { en: "SWEET\nRICH", vi: "NGỌT\nĐẬM" },
    image: a.images["take-away-da-nang-product"],
    imageBox: [68.9472, 178.2756, 184.7042, 277.0563],
    stickerAsset: a.decorations["sticker-08"],
    stickerBox: [107.1276, 96.3573, 91.7466, 68.2707],
    stickerTextBox: [116.5125, 98.7312, 74, 60],
    stickerMatrix: [0.9925, -0.1219, 0.1219, 0.9925],
  },
  {
    id: "raw-cane-sugar",
    name: { en: "RAW CANE SUGAR", vi: "ĐƯỜNG MÍA THÔ" },
    sticker: { en: "PURE\nNATURAL", vi: "TỰ\nNHIÊN" },
    image: a.images["take-away-hue-product"],
    imageBox: [42.0235, 174.4262, 229.918, 287.2951],
    stickerAsset: a.decorations["sticker-09"],
    stickerBox: [84.7953, 99.0993, 136.8569, 68.2707],
    stickerTextBox: [94.1802, 101.4733, 119, 60],
    stickerMatrix: [0.9925, -0.1219, 0.1219, 0.9925],
  },
];

export type { ClassicProduct };
