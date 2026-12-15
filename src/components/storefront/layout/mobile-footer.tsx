import type { Locale } from "@/lib/storefront-locale";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "../ui/artboard";
import { Artwork } from "../ui/artwork";
import { DesignText } from "../ui/design-text";
import styles from "./site-footer.module.css";
import { FooterSocialLinks } from "./footer-social-links";
import { FooterHeading, FooterLocation } from "./footer-content";

export function MobileFooter({ locale }: { locale: Locale }) {
  return (
    <div className={styles.mobile} data-footer-compact>
      <FooterHeading locale={locale} />
      <Artboard id="footer-compact-art" height={700} className={styles.mobileArt}>
        <DesignText
          box={[106, 260, 1308, 269]}
          font="modak"
          size="min(35vw, 38.0435cqw)"
          lineHeight="0.5"
          color="#1b5b35"
          align="center"
          outline="#ffffff"
          outlineWidth="min(2.5vw, 2.7174cqw)"
          motion="chars"
        >
          CANE
        </DesignText>
        <Artwork
          asset={a.images["left-dense-cane-gen-from-reference"]}
          box={[-38, 50, 275, 550]}
          className={styles.plant}
        />
        <Artwork
          asset={a.images["left-dense-cane-gen-from-reference"]}
          box={[1212, 90, 275, 550]}
          matrix={[0.9397, -0.342, 0.342, 0.9397]}
          className={styles.plant}
        />
        <span className={styles.compactFlightViewport} aria-hidden="true">
          <Artwork
            asset={a.products["cane-juice-cup"].cutout}
            box={[335, 45, 160, 240]}
            className="footer-flight"
          />
          <Artwork
            asset={a.products["cane-syrup"].cutout}
            box={[1095, 100, 142, 213]}
            matrix={[0.9925, 0.1219, -0.1219, 0.9925]}
            className="footer-flight"
          />
          <Artwork
            asset={a.images["peeled-cane-segments-gen-from-reference"]}
            box={[325, 550, 200, 125]}
            className="footer-flight"
          />
          <Artwork
            asset={a.images["sugar-cubes-and-leaves"]}
            box={[1144, 455, 252, 168]}
            className="footer-flight"
          />
        </span>
      </Artboard>
      <FooterSocialLinks locale={locale} className={styles.mobileSocial} />
      <FooterLocation locale={locale} />
    </div>
  );
}
