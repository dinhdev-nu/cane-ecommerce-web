import type { Locale } from "@/lib/storefront-locale";
import { tasteCopy } from "./taste-copy";
import { MobileTasteTheGoodness } from "./mobile-taste-the-goodness";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { ShopLink } from "@/components/storefront/ui/shop-link";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 259:156. Art is positioned in this section's local space.
export function TasteTheGoodnessSection({
  locale,
  precedingSection = "take-away",
}: {
  locale: Locale;
  precedingSection?: "take-away" | "catalog" | "contact" | "our-story";
}) {
  const copy = tasteCopy[locale];
  const fromCatalog = precedingSection === "catalog";
  const withWave = precedingSection !== "catalog";
  const wave = a.decorations[precedingSection === "contact" ? "contact-wave" : "taste-wave"];
  return (
    <div id="taste">
      <Artboard
        height={fromCatalog ? 941.48 : 1111.48}
        label={copy.label}
        className={`${styles.taste} ${fromCatalog ? styles.tasteFromCatalog : ""}`}
        background="#f6ebd6"
      >
        {withWave && <Artwork asset={wave} box={[0, 0, 1520.8, 300]} />}
        <div className={styles.tasteContent}>
          <DesignText
            box={[70, locale === "vi" ? 333 : 353.48, 361, 39]}
            matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
            font="modak"
            size={35.5862}
            lineHeight="0.9"
            color="#1b5b35"
            align="left"
            outline="#ffffff"
            outlineWidth="1vw"
          >
            {copy.kicker}
          </DesignText>
          <DesignText
            box={[70, locale === "vi" ? 415 : 426.48, 536, 346]}
            font="mouse"
            size={193.262}
            lineHeight={locale === "vi" ? "0.94" : "0.75"}
            color="#1b5b35"
            align="left"
            outline="#ffffff"
            outlineWidth="1vw"
            as="h2"
          >
            {copy.heading}
          </DesignText>
          <DesignText
            box={[70, 798.48, 218, 31]}
            font="mouse"
            size={27.6}
            lineHeight={30.41}
            color="#163b27"
            align="left"
          >
            {copy.body[0]}
          </DesignText>
          <DesignText
            box={[70, 829.48, 253, 31]}
            font="mouse"
            size={27.6}
            lineHeight={30.41}
            color="#163b27"
            align="left"
          >
            {copy.body[1]}
          </DesignText>
          <DesignText
            box={[70, 860.48, 144, 31]}
            font="mouse"
            size={22.9425}
            lineHeight={30.41}
            color="#163b27"
            align="left"
          >
            {copy.body[2]}
          </DesignText>
          <Artwork
            asset={a["images"]["purple-cane"]}
            motion="inertia"
            box={[563, 779.4865, 375, 300]}
            matrix={[0.9781, -0.2079, 0.2079, 0.9781]}
            fit="cover"
          />
          <Artwork
            asset={a["images"]["lifestyle-drinking"]}
            motion="inertia"
            box={[700, 370.6687, 585, 650]}
            matrix={[0.9945, -0.1045, 0.1045, 0.9945]}
            fit="cover"
            radius={38}
          />
          <Artwork
            asset={a["images"]["sugar-and-leaves-gen"]}
            motion="inertia"
            box={[1200, 617.5196, 360, 365]}
            fit="cover"
          />
          <Artwork asset={a["images"]["sugar-cubes-and-leaves"]} box={[911, 896.5196, 265, 177]} />
          <DesignText
            box={[606, 508.6325, 202, 100]}
            matrix={[0.9903, -0.1392, 0.1392, 0.9903]}
            font="mouse"
            size={60}
            lineHeight={58}
            color="#005236"
            align="center"
            className={styles.tastePhotoLabel}
            motion="pop"
          >
            {copy.people.join("\n")}
          </DesignText>
          <DesignText
            box={[1175, 518.6014, 288, 106.0936]}
            matrix={[0.9903, -0.1392, 0.1392, 0.9903]}
            font="mouse"
            size={66}
            lineHeight={65}
            color="#005236"
            align="center"
            className={styles.tastePhotoLabel}
            motion="pop"
          >
            {copy.drink.join("\n")}
          </DesignText>
          <ShopLink box={[70, 921.48, 203.23, 87.55]} />
        </div>
      </Artboard>
      <MobileTasteTheGoodness
        locale={locale}
        withWave={withWave}
        fromContact={precedingSection === "contact"}
      />
    </div>
  );
}
