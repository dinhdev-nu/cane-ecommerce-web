import Link from "next/link";
import Image from "next/image";
import { storefrontSocialLinks } from "@/config/storefront/site";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { DesignShape } from "@/components/storefront/ui/design-shape";
import styles from "./site-footer.module.css";
import { MobileFooter } from "./mobile-footer";
import { RollingLabel } from "../ui/rolling-label";

// Approved Figma Footer 259:185 / 470:1712.
export function SiteFooter() {
  return (
    <footer id="contact">
      <Artboard height={1000} label="Cane footer" className={styles.art}>
        <DesignText
          box={[1129, 5.32, 328, 50]}
          font="mouse"
          size={43}
          lineHeight={50}
          color="#005236"
          align="left"
        >
          {"GOODNESS TRAVELS FURTHER"}
        </DesignText>
        <DesignShape box={[63, 68, 1394, 2]} color="#45b894" />
        <DesignText
          box={[106, 522, 1308, 269]}
          font="modak"
          size={537.6}
          lineHeight={268.8}
          color="#1b5b35"
          align="center"
          outline="#ffffff"
          outlineWidth={38.4}
        >
          {"CANE"}
        </DesignText>
        <Artwork
          asset={a["images"]["peeled-cane-segments-gen-from-reference"]}
          box={[325, 737, 200, 125]}
        />
        <Artwork
          asset={a["images"]["left-dense-cane-gen-from-reference"]}
          box={[-38, 332, 275, 550]}
        />
        <Artwork
          asset={a["images"]["left-dense-cane-gen-from-reference"]}
          box={[1212.2367, 395.6123, 275, 550]}
          matrix={[0.9397, -0.342, 0.342, 0.9397]}
        />
        <Artwork
          asset={a["products"]["cane-juice-cup"]["cutout"]}
          box={[335, 317, 160, 240]}
        />
        <Artwork
          asset={a["products"]["cane-syrup"]["cutout"]}
          box={[1095, 432, 142, 213]}
          matrix={[0.9925, 0.1219, -0.1219, 0.9925]}
        />
        <Artwork
          asset={a["images"]["sugar-cubes-and-leaves"]}
          box={[235, 737, 245, 163]}
        />
        <Artwork
          asset={a["images"]["sugar-cubes-and-leaves"]}
          box={[1120, 692, 300, 200]}
          fit="cover"
        />
        <Artwork
          asset={a["products"]["cane-syrup"]["cutout"]}
          box={[175, 692, 142, 213]}
          matrix={[0.9877, -0.1564, 0.1564, 0.9877]}
        />
        <DesignText
          box={[60, 943, 264, 42]}
          font="mouse"
          size={27.5025}
          lineHeight={41.47}
          color="#163b27"
          align="left"
        >
          {"© 2024 CANE. SWEETER TOMORROW."}
        </DesignText>
        <DesignText
          box={[1037, 144.8119, 178, 248]}
          matrix={[0.9903, -0.1392, 0.1392, 0.9903]}
          font="mouse"
          size={64}
          lineHeight={62}
          color="#005236"
          align="center"
          outline="#ffffff"
          outlineWidth={8}
        >
          {"NATURAL\nGOODNESS\nALWAYS\nWITH YOU"}
        </DesignText>
        <nav aria-label="Footer" className={styles.nav}>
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
        <div className={styles.social}>
          <span>FOLLOW US</span>
          {(["instagram", "facebook", "youtube"] as const).map((name) => (
            <a
              key={name}
              href={storefrontSocialLinks[name]}
              aria-label={name}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image src={a.icons[name].src} alt="" width={48} height={48} />
            </a>
          ))}
        </div>
      </Artboard>
      <MobileFooter />
    </footer>
  );
}
