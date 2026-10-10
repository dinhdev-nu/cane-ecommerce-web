import Link from "next/link";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ClassicsCarousel } from "./classics-carousel";
import styles from "./mobile-sections.module.css";
export function MobileClassics() {
  return (
    <MobileStory kicker="OUR CLASSICS" title={"FRESH · JUICY\nPURE CANE"}>
      <p>
        Freshly pressed cane juice, golden syrup, tea and naturally sweet treats
        — made for everyday refreshment.
      </p>
      <Link href="/products" className={styles.cta}>
        SHOP NOW
      </Link>
      <ClassicsCarousel />
    </MobileStory>
  );
}
