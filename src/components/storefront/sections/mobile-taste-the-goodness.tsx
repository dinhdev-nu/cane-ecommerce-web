import Link from "next/link";
import Image from "next/image";
import { MobileStory } from "../ui/mobile-story";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-taste-the-goodness.module.css";
export function MobileTasteTheGoodness() {
  return (
    <MobileStory kicker="TAKE A BRIGHTER DAY" title={"TASTE THE\nGOODNESS"}>
      <div className={styles.photo}>
        <Image
          src={a.images["lifestyle-drinking"].src}
          alt="Enjoying fresh cane juice"
          width={585}
          height={650}
          sizes="90vw"
        />
        <span>
          SWEET PEOPLE
          <br />
          HAPPIER DAYS
        </span>
      </div>
      <p>
        PURE FLAVOR. REAL BENEFITS.
        <br />
        MORE GOOD TOGETHER FROM CANE
        <br />
        IN EVERY SIP AND BITE.
      </p>
      <Link className={styles.cta} href="/products">
        SHOP NOW
      </Link>
    </MobileStory>
  );
}
