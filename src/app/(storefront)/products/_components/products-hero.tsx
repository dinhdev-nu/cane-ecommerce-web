import { MobileProductsHero } from "./mobile-products-hero";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard, positionStyle } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import styles from "@/styles/storefront/sections.module.css";
import heroStyles from "./products-hero.module.css";

// Four translucent source badges overlap at this position (470:1453).
const badges = [
  { id: "470:1456", image: a.images.patty },
  { id: "470:1458", image: null },
  { id: "470:1460", image: a.images.tomato },
  { id: "470:1462", image: a.images.lettuce },
];

// Approved Figma section 470:876. Art is positioned in this section's local space.
export function ProductsHero() {
  return (
    <div id="productsHero">
      <Artboard
        height={665.92}
        label="Sweet Cane products"
        className={styles.productsHero}
        background="#bad1bf"
      >
        <Artwork
          asset={a["images"]["menu-hero"]}
          box={[0, 0, 1520.8, 673.6]}
          sizes="(min-width: 768px) 100vw, 1px"
          eager
        />
        <Artwork
          asset={a["images"]["burger"]}
          box={[384, 99.84, 199.68, 199.68]}
          fit="cover"
          eager
        />
        <DesignText
          box={[386.9, 293.29, 747, 196]}
          font="mouse"
          size={230.4}
          lineHeight={195.84}
          color="#e5ac51"
          align="center"
          outline="#ffffff"
          outlineWidth={15.36}
          as="h1"
        >
          {"SWEET CANE"}
        </DesignText>
        <Artwork
          asset={a["decorations"]["products-top-wave"]}
          box={[0, 335.31, 1520.8, 300]}
          matrix={[1, 0, 0, 1.1532]}
          eager
        />
        {badges.map(({ id, image }) => (
          <span
            key={id}
            aria-hidden
            className={heroStyles.ingredientBadge}
            style={positionStyle([1225.11, 165.11, 33.79, 33.79])}
          >
            {image ? (
              <Artwork
                asset={image}
                box={[5.62, 5.62, 22.52, 22.52]}
                fit="fill"
                eager
              />
            ) : null}
          </span>
        ))}
      </Artboard>
      <MobileProductsHero />
    </div>
  );
}
