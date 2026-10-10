import Image from "next/image";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-products-hero.module.css";
export function MobileProductsHero() {
  return (
    <section className={styles.hero} aria-label="Sweet Cane products">
      <Image
        src={a.images["menu-hero"].src}
        alt=""
        fill
        sizes="(max-width: 767px) 100vw, 1px"
        loading="eager"
        style={{ objectFit: "cover" }}
      />
      <Image
        className={styles.smile}
        src={a.images.burger.src}
        alt=""
        width={110}
        height={110}
      />
      <h1>SWEET CANE</h1>
      <Image
        className={styles.wave}
        src={a.decorations["products-top-wave"].src}
        alt=""
        width={1521}
        height={300}
        unoptimized
      />
    </section>
  );
}
