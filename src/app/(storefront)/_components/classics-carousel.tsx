import Image from "next/image";
import Link from "next/link";
import { AutoplayRail } from "@/components/storefront/motion/carousel/autoplay-rail";
import { classicProducts } from "./classic-products";
import styles from "./mobile-sections.module.css";

function Products({ repeated = false }: { repeated?: boolean }) {
  return classicProducts.map((pick) => (
    <Link
      className={styles.pick}
      href={`/products#product-${pick.id}`}
      key={pick.id}
      tabIndex={repeated ? -1 : undefined}
    >
      <span className={styles.sticker}>{pick.sticker.replaceAll("\n", " ")}</span>
      <Image
        src={pick.image.src}
        alt=""
        width={pick.image.width}
        height={pick.image.height}
        sizes="234px"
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
