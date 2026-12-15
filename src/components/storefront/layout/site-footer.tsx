import type { Locale } from "@/lib/storefront-locale";
import { shellCopy } from "@/components/storefront/shell-copy";
import type { ComponentProps } from "react";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard, positionStyle } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import styles from "./site-footer.module.css";
import { MobileFooter } from "./mobile-footer";
import { SiteFooterMotion } from "./site-footer-motion";
import { FooterSocialLinks } from "./footer-social-links";
import { FooterHeading, FooterLocation } from "./footer-content";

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
export function SiteFooter({ locale }: { locale: Locale }) {
  return (
    <SiteFooterMotion>
      <Artboard
        id="footer-wide-art"
        height={750}
        label={shellCopy[locale].footer.label}
        className={styles.art}
      >
        <FooterHeading locale={locale} />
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
        <FooterSocialLinks locale={locale} className={styles.social} />
        <FooterLocation locale={locale} />
      </Artboard>
      <MobileFooter locale={locale} />
    </SiteFooterMotion>
  );
}
