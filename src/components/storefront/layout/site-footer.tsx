import Link from "next/link";
import Image from "next/image";
import type { ComponentProps } from "react";
import { storefrontBrand } from "@/config/storefront/site";
import { ShopInformation } from "@/features/storefront/shop/components/shop-information";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard, positionStyle } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import styles from "./site-footer.module.css";
import { MobileFooter } from "./mobile-footer";
import { RollingLabel } from "../ui/rolling-label";
import { SiteFooterMotion } from "./site-footer-motion";

function FooterFlightArtwork({
  box,
  matrix,
  ...artwork
}: Pick<ComponentProps<typeof Artwork>, "asset" | "box" | "matrix" | "fit">) {
  return (
    <span className={styles.flightViewport} aria-hidden="true">
      <span style={positionStyle(box, matrix)}>
        <span className={`footer-flight ${styles.flightMotion}`} data-footer-flight-motion>
          <Artwork
            {...artwork}
            box={[0, 0, box[2], box[3]]}
            className={styles.flightPresentation}
          />
        </span>
      </span>
    </span>
  );
}

// Approved Figma Footer 259:185 / 470:1712.
export function SiteFooter() {
  return (
    <SiteFooterMotion>
      <Artboard id="footer-wide-art" height={750} label="Cane footer" className={styles.art}>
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
        <span
          data-footer-underline
          aria-hidden="true"
          style={{
            ...positionStyle([63, 68, 1394, 2]),
            background: "#45b894",
            pointerEvents: "none",
          }}
        />
        <DesignText
          box={[106, 345, 1308, 269]}
          font="modak"
          size="min(35vw, 35.3501cqw)"
          lineHeight="0.5"
          color="#1b5b35"
          align="center"
          outline="#ffffff"
          outlineWidth="min(2.5vw, 2.525cqw)"
          motion="chars"
        >
          {"CANE"}
        </DesignText>
        <FooterFlightArtwork
          asset={a["images"]["peeled-cane-segments-gen-from-reference"]}
          box={[325, 555, 200, 125]}
        />
        <Artwork
          asset={a["images"]["left-dense-cane-gen-from-reference"]}
          box={[-38, 165, 275, 550]}
          className={styles.plant}
        />
        <Artwork
          asset={a["images"]["left-dense-cane-gen-from-reference"]}
          box={[1212.2367, 210, 275, 550]}
          matrix={[0.9397, -0.342, 0.342, 0.9397]}
          className={styles.plant}
        />
        <FooterFlightArtwork
          asset={a["products"]["cane-juice-cup"]["cutout"]}
          box={[335, 125, 160, 240]}
        />
        <FooterFlightArtwork
          asset={a["products"]["cane-syrup"]["cutout"]}
          box={[1095, 240, 142, 213]}
          matrix={[0.9925, 0.1219, -0.1219, 0.9925]}
        />
        <FooterFlightArtwork
          asset={a["images"]["sugar-cubes-and-leaves"]}
          box={[1144, 506, 252, 168]}
          fit="cover"
        />
        <DesignText
          box={[100, 685, 264, 42]}
          font="mouse"
          size={27.5025}
          lineHeight={41.47}
          color="#163b27"
          align="left"
        >
          {"© 2024 CANE. SWEETER TOMORROW."}
        </DesignText>
        <nav aria-label="Footer" className={styles.nav} data-footer-nav>
          <Link href={storefrontRoutes.home} data-roll-trigger data-navigation-top>
            <RollingLabel>HOME</RollingLabel>
          </Link>
          <Link href={storefrontRoutes.products} data-roll-trigger>
            <RollingLabel>PRODUCTS</RollingLabel>
          </Link>
          <Link href="/#pure" data-roll-trigger data-navigation-section="pure">
            <RollingLabel>STORY</RollingLabel>
          </Link>
          <Link href={storefrontRoutes.contact} data-roll-trigger>
            <RollingLabel>CONTACT</RollingLabel>
          </Link>
        </nav>
        <div className={styles.social}>
          <span data-motion="lines">FOLLOW US</span>
          {(["instagram", "facebook", "youtube"] as const).map((name) => (
            <span key={name} aria-label={`${name} profile has not been confirmed`}>
              {storefrontBrand.socialProfiles[name] ? (
                <a
                  href={storefrontBrand.socialProfiles[name]!}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image src={a.icons[name].src} alt={name} width={48} height={48} />
                </a>
              ) : (
                <Image src={a.icons[name].src} alt="" width={48} height={48} />
              )}
            </span>
          ))}
        </div>
      </Artboard>
      <MobileFooter />
      <ShopInformation />
    </SiteFooterMotion>
  );
}
