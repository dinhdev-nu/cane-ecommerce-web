import Link from "next/link";
import Image from "next/image";
import { storefrontSocialLinks } from "@/config/storefront/site";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "../ui/artboard";
import { Artwork } from "../ui/artwork";
import { DesignText } from "../ui/design-text";
import styles from "./site-footer.module.css";
import { RollingLabel } from "../ui/rolling-label";

export function MobileFooter() {
  return (
    <div className={styles.mobile}>
      <nav aria-label="Footer">
        <Link href="/" data-roll-trigger>
          <RollingLabel>HOME</RollingLabel>
        </Link>
        <Link href="/products" data-roll-trigger>
          <RollingLabel>PRODUCTS</RollingLabel>
        </Link>
        <Link href="/#pure" data-roll-trigger>
          <RollingLabel>OUR STORY</RollingLabel>
        </Link>
        <Link href="/#contact" data-roll-trigger>
          <RollingLabel>CONTACT</RollingLabel>
        </Link>
      </nav>
      <Artboard height={850} className={styles.mobileArt}>
        <DesignText
          box={[106, 375, 1308, 269]}
          font="modak"
          size={537.6}
          lineHeight={268.8}
          color="#1b5b35"
          align="center"
          outline="#ffffff"
          outlineWidth={38.4}
        >
          CANE
        </DesignText>
        <Artwork
          asset={a.images["left-dense-cane-gen-from-reference"]}
          box={[-38, 140, 275, 550]}
        />
        <Artwork
          asset={a.images["left-dense-cane-gen-from-reference"]}
          box={[1212, 205, 275, 550]}
          matrix={[0.9397, -0.342, 0.342, 0.9397]}
        />
        <Artwork
          asset={a.products["cane-juice-cup"].cutout}
          box={[335, 100, 160, 240]}
        />
        <Artwork
          asset={a.images["sugar-cubes-and-leaves"]}
          box={[235, 590, 245, 163]}
        />
        <Artwork
          asset={a.products["cane-syrup"].cutout}
          box={[1095, 215, 142, 213]}
          matrix={[0.9925, 0.1219, -0.1219, 0.9925]}
        />
        <Artwork
          asset={a.images["peeled-cane-segments-gen-from-reference"]}
          box={[325, 700, 200, 125]}
        />
        <Artwork
          asset={a.images["sugar-cubes-and-leaves"]}
          box={[1120, 580, 300, 200]}
        />
        <Artwork
          asset={a.products["cane-syrup"].cutout}
          box={[175, 560, 142, 213]}
          matrix={[0.9877, -0.1564, 0.1564, 0.9877]}
        />
      </Artboard>
      <div className={styles.mobileSocial}>
        <span>FOLLOW US</span>
        {(["instagram", "facebook", "youtube"] as const).map((name) => (
          <a
            key={name}
            href={storefrontSocialLinks[name]}
            aria-label={name}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image src={a.icons[name].src} alt="" width={32} height={32} />
          </a>
        ))}
      </div>
      <p className={styles.copyright}>© 2024 CANE. SWEETER TOMORROW.</p>
    </div>
  );
}
