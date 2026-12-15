import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import { freshTitleRows } from "./freshly-pressed-heading";
import { MobileFreshlyPressed } from "./mobile-freshly-pressed";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard, positionStyle } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { ArcTitle } from "@/components/storefront/ui/arc-title";
import { AnimatedEyes } from "@/components/storefront/motion/eyes/animated-eyes";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 259:41. Art is positioned in this section's local space.
export function FreshlyPressedSection({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].fresh;
  const rows = freshTitleRows(locale);
  // The upper wave stretches toward the Vietnamese kicker on scroll.
  // Move the desktop artwork and its eye tracking together, at their original scale.
  const inset = locale === "vi" ? { top: 44, bottom: 20 } : { top: 0, bottom: 0 };
  const height = 1100 + inset.top + inset.bottom;
  const content = (
    <>
      <DesignText
        box={[510, locale === "vi" ? 149 : 194, 500, 40]}
        matrix={[0.9903, -0.1392, 0.1392, 0.9903]}
        font="modak"
        size="2.2vw"
        lineHeight="0.9"
        color="#1b5b35"
        outline="white"
        outlineWidth="1vw"
        align="center"
      >
        {copy.kicker}
      </DesignText>
      <ArcTitle
        box={[381, locale === "vi" ? 338.81 : 388.01, 757, 24]}
        glyphs={rows[0]}
        fontSize={230.4}
      />
      <ArcTitle box={[381, 560.81, 757, 24]} glyphs={rows[1]} fontSize={230.4} />
      <Artwork asset={a["images"]["freshly-pressed-mascot"]} box={[279.9996, 492.01, 960, 640]} />
      <DesignText
        box={[47.9732, 819.2327, 278, 96]}
        matrix={[0.9976, -0.0698, 0.0698, 0.9976]}
        font="mouse"
        size={28}
        lineHeight={31}
        color="#fff5df"
        align="center"
      >
        {copy.benefits[0]}
      </DesignText>
      <DesignText
        box={[1257.4574, 818.7793, 235, 96]}
        matrix={[0.9976, -0.0698, 0.0698, 0.9976]}
        font="mouse"
        size={28}
        lineHeight={31}
        color="#fff5df"
        align="center"
      >
        {copy.benefits[1]}
      </DesignText>
      <Artwork asset={a["decorations"]["freshly-pressed-underline"]} box={[113, 905, 155, 29]} />
      <Artwork asset={a["decorations"]["freshly-pressed-underline"]} box={[1300, 895, 155, 29]} />
      <Artwork
        asset={a["decorations"]["freshly-pressed-hand-left"]}
        box={[583, 766, 121.6808, 140.7605]}
        matrix={[0.9781, -0.2079, 0.2079, 0.9781]}
      />
      <Artwork
        asset={a["decorations"]["freshly-pressed-hand-right"]}
        box={[855, 746, 123.2116, 140.3737]}
        matrix={[0.9781, 0.2079, -0.2079, 0.9781]}
      />
      <AnimatedEyes box={[0, 0, 1520.8, 1235]} />
      <Artwork
        asset={a["images"]["cane-left"]}
        box={[-191.3518, -122.99, 666.6667, 1000]}
        matrix={[0.9848, 0.1736, -0.1736, 0.9848]}
        fit="cover"
      />
      <Artwork
        asset={a["images"]["cane-right"]}
        box={[1082, 29.739, 562.799, 1000]}
        matrix={[0.9848, -0.1736, 0.1736, 0.9848]}
        fit="cover"
      />
      <h2 className="sr-only">{copy.heading}</h2>
    </>
  );
  return (
    <div id="fresh" data-header-tone="light">
      <Artboard height={height} label={copy.label} className={styles.fresh}>
        <Artwork
          asset={a["decorations"]["freshly-pressed-background"]}
          box={[0, 0, 1520.8, height]}
          className={styles.freshBackdrop}
        />
        {locale === "vi" ? (
          <div style={positionStyle([0, inset.top, 1520.8, 1100])}>{content}</div>
        ) : (
          content
        )}
      </Artboard>
      <MobileFreshlyPressed locale={locale} />
    </div>
  );
}
