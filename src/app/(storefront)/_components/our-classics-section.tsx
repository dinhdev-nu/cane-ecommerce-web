import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import { MobileClassics } from "./mobile-classics";
import { DesktopClassicsCarousel } from "./desktop-classics-carousel";
import { ClassicsBadge } from "./classics-badge";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { ShopLink } from "@/components/storefront/ui/shop-link";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 259:219. Art is positioned in this section's local space.
export function OurClassicsSection({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].classics;
  return (
    <div id="classics">
      <Artboard height={1262.39} label={copy.label} className={styles.classics}>
        <DesignText
          box={[478.8, -12, 533, 209]}
          font="modak"
          size="15vw"
          lineHeight={209}
          color="#d0df46"
          align="center"
          outline="#ffffff"
          outlineWidth="1vw"
        >
          {"CANE"}
        </DesignText>
        <DesignText
          box={[335, locale === "vi" ? 222 : 258, 855, 357]}
          font="mouse"
          size={locale === "vi" ? "13.5vw" : "15vw"}
          lineHeight={locale === "vi" ? "0.92" : "0.75"}
          color="#114f38"
          align="center"
          outline="#ffffff"
          outlineWidth="1vw"
          as="h2"
        >
          {copy.heading.join("\n")}
        </DesignText>
        <DesignText
          box={[356, 628, 800, 40]}
          font="mouse"
          size={35}
          lineHeight={40}
          color="#114f38"
          align="center"
        >
          {copy.intro[0]}
        </DesignText>
        <DesignText
          box={[356, 668, 800, 40]}
          font="mouse"
          size={35}
          lineHeight={40}
          color="#114f38"
          align="center"
        >
          {copy.intro[1]}
        </DesignText>
        <DesignText
          box={[621.9904, 198.6336, 290, 48]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
          font="modak"
          size="2.8vw"
          lineHeight="0.9"
          color="#114f38"
          align="center"
          outline="#ffffff"
          outlineWidth="1vw"
        >
          {copy.kicker}
        </DesignText>
        <Artwork
          asset={a["images"]["take-away-ho-chi-minh-product"]}
          motion="inertia"
          box={[77.9998, 290.3493, 205.9446, 284.1]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
        />
        <ClassicsBadge
          position={[238.9998, 225.2277]}
          matrix={[0.9877, -0.1564, 0.1564, 0.9877]}
          motion="lines"
        >
          {copy.badge}
        </ClassicsBadge>
        <DesignText
          box={[77.267, 601.2487, 320, 44]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
          font="mouse"
          size={42}
          lineHeight={44}
          color="#114f38"
          align="center"
        >
          {copy.bottle.name}
        </DesignText>
        <DesignText
          box={[81.4505, 649.066, 320, 32]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
          font="mouse"
          size={30}
          lineHeight={32}
          color="#114f38"
          align="center"
        >
          {copy.bottle.copy}
        </DesignText>
        <Artwork
          asset={a["images"]["our-classics-product-01"]}
          motion="inertia"
          box={[1234.6098, 290.3211, 224.4865, 289.6157]}
          matrix={[0.9962, 0.0872, -0.0872, 0.9962]}
        />
        <DesignText
          box={[1172.5504, 598.0834, 320, 44]}
          matrix={[0.9962, 0.0872, -0.0872, 0.9962]}
          font="mouse"
          size={42}
          lineHeight={44}
          color="#114f38"
          align="center"
        >
          {copy.candy.name}
        </DesignText>
        <DesignText
          box={[1168.3669, 645.9007, 320, 32]}
          matrix={[0.9962, 0.0872, -0.0872, 0.9962]}
          font="mouse"
          size={30}
          lineHeight={32}
          color="#114f38"
          align="center"
        >
          {copy.candy.copy}
        </DesignText>
        <ClassicsBadge
          position={[1304.8031, 252.4]}
          matrix={[0.9998, 0.0175, -0.0175, 0.9998]}
          motion="lines"
        >
          {copy.badge}
        </ClassicsBadge>
        <DesktopClassicsCarousel locale={locale} />
        <Artwork asset={a["decorations"]["classics-edge-fade"]} box={[0, 770, 1520.8, 615]} />
        <ShopLink box={[658.96, 729, 203.23, 87.55]} />
      </Artboard>
      <MobileClassics locale={locale} />
    </div>
  );
}
