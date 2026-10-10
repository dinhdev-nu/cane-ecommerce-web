import Image from "next/image";
import Link from "next/link";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-sections.module.css";
const picks = [
  {
    name: "ĐƯỜNG MÍA NGUYÊN CHẤT",
    sticker: "SWEET SNACK",
    asset: a.images["our-classics-product-02"],
    id: "whole-cane-sugar",
  },
  {
    name: "NƯỚC MÍA TƯƠI UỐNG LIỀN",
    sticker: "FRESH & COOL",
    asset: a.images["take-away-sa-pa-product"],
    id: "cane-juice-cup",
  },
  {
    name: "MẬT MÍA",
    sticker: "RICH TASTE",
    asset: a.images["take-away-ha-noi-product"],
    id: "cane-molasses",
  },
  {
    name: "MÍA SẤY / TRÀ MÍA",
    sticker: "NATURAL & LIGHT",
    asset: a.images["take-away-can-tho-product"],
    id: "cane-tea",
  },
  {
    name: "NƯỚC MÍA",
    sticker: "FRESH",
    asset: a.images["our-classics-product-03"],
    id: "cane-juice-bottle",
  },
  {
    name: "CANE CANDY",
    sticker: "SWEET CANDY",
    asset: a.images["our-classics-product-01"],
    id: "cane-candy",
  },
  {
    name: "GIẤM MÍA",
    sticker: "TANGY FRESH",
    asset: a.images["our-classics-product-04"],
    id: "cane-vinegar",
  },
  {
    name: "SYRUP MÍA",
    sticker: "SWEET RICH",
    asset: a.images["take-away-da-nang-product"],
    id: "cane-syrup",
  },
  {
    name: "ĐƯỜNG MÍA THÔ",
    sticker: "PURE NATURAL",
    asset: a.images["take-away-hue-product"],
    id: "raw-cane-sugar",
  },
];
export function ClassicsCarousel() {
  return (
    <div
      className={styles.rail}
      tabIndex={0}
      role="region"
      aria-label="Explore our classics; scroll for more products"
    >
      {picks.map((pick) => (
        <Link
          className={styles.pick}
          href={`/products#product-${pick.id}`}
          key={pick.id}
        >
          <span className={styles.sticker}>{pick.sticker}</span>
          <Image
            src={pick.asset.src}
            alt=""
            width={pick.asset.width}
            height={pick.asset.height}
            sizes="260px"
          />
          <span className={styles.pickName}>{pick.name}</span>
        </Link>
      ))}
    </div>
  );
}
