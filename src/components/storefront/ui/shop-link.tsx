import Link from "next/link";
import { storefrontAssets } from "@/config/storefront/assets";
import { designUnit, positionStyle, type DesignBox } from "./artboard";
import styles from "./shop-link.module.css";
export function ShopLink({ box }: { box: DesignBox }) {
  return (
    <Link
      href="/products"
      className={styles.link}
      style={{
        ...positionStyle(box),
        backgroundImage: `url(${storefrontAssets.decorations["oval-badge"].src})`,
        fontSize: designUnit(27.6),
      }}
    >
      SHOP NOW
    </Link>
  );
}
