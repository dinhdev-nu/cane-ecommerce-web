import Image from "next/image";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-sections.module.css";
export function MobilePureGoodness() {
  return (
    <MobileStory
      kicker="PURE GOODNESS"
      title={"EVERY STEM\nFULL OF\nNATURAL\nGOODNESS"}
      id="story-mobile"
    >
      <div className={styles.pureImages}>
        <Image
          src={a.images["purple-cane"].src}
          alt="Purple cane"
          width={330}
          height={247}
          sizes="45vw"
        />
        <Image
          src={a.images["our-classics-product-02"].src}
          alt="Whole cane sugar"
          width={307}
          height={175}
          sizes="45vw"
        />
      </div>
    </MobileStory>
  );
}
