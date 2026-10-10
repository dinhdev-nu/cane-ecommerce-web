import Image from "next/image";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-sections.module.css";
export function MobileCrafted() {
  return (
    <MobileStory>
      <Image
        src={a.images.press.src}
        alt="Fresh purple cane being pressed into juice"
        width={1774}
        height={887}
        sizes="(max-width: 767px) calc(100vw - 40px), 1px"
        className={styles.pressImage}
      />
    </MobileStory>
  );
}
