import { MobileClassics } from "./mobile-classics";
import { DesktopClassicsCarousel } from "./desktop-classics-carousel";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { DesignShape } from "@/components/storefront/ui/design-shape";
import { ShopLink } from "@/components/storefront/ui/shop-link";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 259:219. Art is positioned in this section's local space.
export function OurClassicsSection() {
  return (
    <div id="classics">
      <Artboard
        height={1262.39}
        label="Our classics"
        className={styles.classics}
      >
        <Artwork
          asset={a["decorations"]["our-classics-transition"]}
          box={[0, 1130, 1520.8, 400]}
        />
        <DesignText
          box={[478.8, 58, 533, 209]}
          font="modak"
          size={218.88}
          lineHeight={209}
          color="#d0df46"
          align="center"
          outline="#ffffff"
          outlineWidth={14.592}
        >
          {"CANE"}
        </DesignText>
        <DesignText
          box={[335, 258, 855, 357]}
          font="mouse"
          size={226}
          lineHeight={180}
          color="#114f38"
          align="center"
          outline="#ffffff"
          outlineWidth={15.36}
          as="h2"
        >
          {"FRESH · JUICY\nPURE CANE"}
        </DesignText>
        <DesignText
          box={[356, 628, 800, 40]}
          font="mouse"
          size={35}
          lineHeight={40}
          color="#114f38"
          align="center"
        >
          {"Freshly pressed cane juice, golden syrup, tea"}
        </DesignText>
        <DesignText
          box={[356, 668, 800, 40]}
          font="mouse"
          size={35}
          lineHeight={40}
          color="#114f38"
          align="center"
        >
          {"and naturally sweet treats — made for everyday refreshment."}
        </DesignText>
        <DesignText
          box={[621.9904, 198.6336, 290, 48]}
          matrix={[0.9986, -0.0523, 0.0614, 0.9981]}
          font="lilita"
          size={38}
          lineHeight={48}
          color="#114f38"
          align="center"
          outline="#ffffff"
          outlineWidth={15.36}
        >
          {"OUR CLASSICS"}
        </DesignText>
        <Artwork
          asset={a["images"]["take-away-ho-chi-minh-product"]}
          box={[77.9998, 290.3493, 205.9446, 284.1]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
        />
        <DesignShape
          box={[238.9998, 225.2277, 82, 46]}
          matrix={[0.9877, -0.1564, 0.1564, 0.9877]}
          color="#ffffff"
          radius={18}
        />
        <DesignText
          box={[251.4533, 230.3425, 59, 32]}
          matrix={[0.9877, -0.1564, 0.1564, 0.9877]}
          font="lilita"
          size={28}
          lineHeight={32}
          color="#114f38"
          align="center"
        >
          {"NEW"}
        </DesignText>
        <DesignText
          box={[77.267, 601.2487, 320, 44]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
          font="mouse"
          size={42}
          lineHeight={44}
          color="#114f38"
          align="center"
        >
          {"BOTTLED CANE JUICE"}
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
          {"Fresh Purple Cane Juice · 300 ml"}
        </DesignText>
        <Artwork
          asset={a["images"]["our-classics-product-01"]}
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
          {"CANE CANDY"}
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
          {"Sweet sugarcane treats · 150 g"}
        </DesignText>
        <DesignShape
          box={[1304.8031, 252.4, 82, 46]}
          matrix={[0.9998, 0.0175, -0.0175, 0.9998]}
          color="#ffffff"
          radius={18}
        />
        <DesignText
          box={[1316.1791, 259.5997, 59, 32]}
          matrix={[0.9998, 0.0175, -0.0175, 0.9998]}
          font="lilita"
          size={28}
          lineHeight={32}
          color="#114f38"
          align="center"
        >
          {"NEW"}
        </DesignText>
        <DesktopClassicsCarousel />
        <Artwork
          asset={a["decorations"]["classics-edge-fade"]}
          box={[0, 770, 1520.8, 615]}
        />
        <ShopLink box={[658.96, 729, 203.23, 87.55]} />
      </Artboard>
      <MobileClassics />
    </div>
  );
}
