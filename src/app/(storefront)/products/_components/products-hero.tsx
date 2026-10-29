import { MobileProductsHero } from "./mobile-products-hero";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { productsHeroContent } from "./products-hero-content";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 470:876. Art is positioned in this section's local space.
export function ProductsHero() {
  return (
    <div id="productsHero">
      <Artboard
        height={665.92}
        label={productsHeroContent.label}
        className={styles.productsHero}
        background="#bad1bf"
      >
        <Artwork
          asset={a["images"]["menu-hero"]}
          box={[0, 0, 1520.8, 673.6]}
          sizes="(min-width: 64.0625rem) 100vw, 1px"
          media={storefrontMotionMedia.wide}
          eager
        />
        <Artwork
          asset={a.images["products-hero-smile"]}
          box={[185, 99.84, 199.68, 199.68]}
          media={storefrontMotionMedia.wide}
          eager
        />
        <DesignText
          box={[270.4, 80, 980, 392]}
          font="mouse"
          size="15vw"
          lineHeight="0.85"
          color="#e5ac51"
          align="center"
          outline="#ffffff"
          outlineWidth="1vw"
          as="h1"
        >
          {productsHeroContent.headline}
        </DesignText>
        <Artwork
          asset={a["decorations"]["products-top-wave"]}
          box={[0, 335.31, 1520.8, 300]}
          matrix={[1, 0, 0, 1.1532]}
          eager
        />
      </Artboard>
      <MobileProductsHero />
    </div>
  );
}
