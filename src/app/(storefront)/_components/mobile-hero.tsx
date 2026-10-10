import Image from "next/image";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import styles from "./mobile-sections.module.css";
export function MobileHero() {
  return (
    <div className={styles.heroMobile}>
      <MobileStory
        title={"SWEET CANE"}
        kicker="PRESSED FRESH · PURE CANE"
        as="h1"
      >
        <Image
          src={a.images.hero.src}
          alt="Fresh cane juice, bottled juice and cane tea"
          width={664}
          height={567}
          sizes="100vw"
          loading="eager"
          className={styles.heroImage}
        />
        <p>Drinks · Tea · Snacks · More</p>
        <p>
          Pressed fresh from sun-ripened cane, our signature juice brings a
          little sunshine to every sip.
        </p>
        <p>
          Discover golden cane syrup, raw sugar and little sweet treats, all
          crafted from one extraordinary plant.
        </p>
      </MobileStory>
    </div>
  );
}
