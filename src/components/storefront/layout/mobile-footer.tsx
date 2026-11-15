import Link from "next/link";
import Image from "next/image";
import { storefrontBrand } from "@/config/storefront/site";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "../ui/artboard";
import { Artwork } from "../ui/artwork";
import { DesignText } from "../ui/design-text";
import styles from "./site-footer.module.css";
import { RollingLabel } from "../ui/rolling-label";

export function MobileFooter() {
  return (
    <div className={styles.mobile} data-footer-compact>
      <nav aria-label="Footer" data-footer-nav>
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
      <span className={styles.mobileUnderline} data-footer-underline aria-hidden="true" />
      <div className={styles.mobileSocial}>
        <span data-motion="lines">FOLLOW US</span>
        {(["instagram", "facebook", "youtube"] as const).map((name) => (
          <span key={name} aria-label={`${name} profile has not been confirmed`}>
            {storefrontBrand.socialProfiles[name] ? (
              <a
                href={storefrontBrand.socialProfiles[name]!}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image src={a.icons[name].src} alt={name} width={32} height={32} />
              </a>
            ) : (
              <Image src={a.icons[name].src} alt="" width={32} height={32} />
            )}
          </span>
        ))}
      </div>
      <p className={styles.copyright} data-motion="lines">
        © 2024 CANE. SWEETER TOMORROW.
      </p>
    </div>
  );
}
