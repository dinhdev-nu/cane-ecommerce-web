import Image from "next/image";
import Link from "next/link";
import { AutoplayRail } from "@/components/storefront/motion/carousel/autoplay-rail";
import { classicProducts } from "./classic-products";
import { ClassicsBadge } from "./classics-badge";
import styles from "./mobile-sections.module.css";

function Products({ repeated = false }: { repeated?: boolean }) {
  return classicProducts.map((pick) => (
    <Link
      className={styles.pick}
      href={`/products#product-${pick.id}`}
      key={pick.id}
      tabIndex={repeated ? -1 : undefined}
    >
      <ClassicsBadge className={styles.sticker} artwork={pick.stickerAsset}>
        {pick.sticker}
      </ClassicsBadge>
      <Image
        src={pick.image.src}
        alt=""
        width={pick.image.width}
        height={pick.image.height}
        sizes="(min-width: 64.0625rem) 1px, 42vw"
      />
      <span className={styles.pickName}>{pick.name}</span>
    </Link>
  ));
}

export function ClassicsCarousel() {
  return (
    <AutoplayRail
      className={styles.rail}
      groupClassName={styles.railGroup}
      repeated={<Products repeated />}
    >
      <Products />
    </AutoplayRail>
  );
}
