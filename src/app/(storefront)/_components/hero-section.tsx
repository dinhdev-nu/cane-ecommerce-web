import { MobileHero } from "./mobile-hero";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard, positionStyle } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { BannerEyes } from "@/components/storefront/motion/eyes/banner-eyes";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 259:7. Art is positioned in this section's local space.
export function HeroSection() {
  return (
    <div id="hero">
      <Artboard height={673.6} label="Sweet Cane" className={styles.hero}>
        <div data-motion="badge" style={positionStyle([1032, 447, 282, 76])}>
          <Artwork
            media={storefrontMotionMedia.wide}
            asset={a["decorations"]["category-brush"]}
            box={[0, 0, 282, 76]}
            eager
          />
          <DesignText
            box={[27, 33.0974, 230, 40]}
            matrix={[0.9903, -0.1392, 0.1392, 0.9903]}
            font="mouse"
            size={30}
            lineHeight={40}
            color="#155336"
            align="left"
            motion="none"
          >
            {"Drinks · Tea · Snacks · More"}
          </DesignText>
        </div>
        <DesignText
          box={[39.4, 595.14, 302, 83]}
          font="mouse"
          size={27.6}
          lineHeight={27.65}
          color="#155336"
          align="left"
        >
          {
            "Pressed fresh from sun-ripened cane,\nour signature juice brings a little\nsunshine to every sip."
          }
        </DesignText>
        <DesignText
          box={[1175.4, 595.14, 308, 83]}
          font="mouse"
          size={27.6}
          lineHeight={27.65}
          color="#155336"
          align="right"
        >
          {
            "Discover golden cane syrup, raw sugar\nand little sweet treats, all crafted\nfrom one extraordinary plant."
          }
        </DesignText>
        <Artwork
          media={storefrontMotionMedia.wide}
          asset={a["heroLetters"][0]}
          motion="letter"
          box={[26.9962, 248.0007, 138.9998, 260.9988]}
          eager
        />
        <Artwork
          media={storefrontMotionMedia.wide}
          asset={a["heroLetters"][1]}
          motion="letter"
          box={[142.9998, 281, 174.9639, 196.4424]}
          eager
        />
        <Artwork
          media={storefrontMotionMedia.wide}
          asset={a["heroLetters"][2]}
          motion="letter"
          box={[327.9998, 301, 118, 189]}
          eager
        />
        <Artwork
          media={storefrontMotionMedia.wide}
          asset={a["heroLetters"][3]}
          motion="letter"
          box={[419.9998, 263.2411, 119.2502, 184.0361]}
          matrix={[0.9986, -0.0523, 0.0523, 0.9986]}
          eager
        />
        <Artwork
          media={storefrontMotionMedia.wide}
          asset={a["heroLetters"][4]}
          motion="letter"
          box={[490.9998, 213.2385, 106, 185]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
          eager
        />
        <Artwork
          media={storefrontMotionMedia.wide}
          asset={a["heroLetters"][5]}
          motion="letter"
          box={[959.3455, 96, 168.9868, 275.6587]}
          matrix={[0.9659, 0.2588, -0.2588, 0.9659]}
          eager
        />
        <Artwork
          media={storefrontMotionMedia.wide}
          asset={a["heroLetters"][6]}
          motion="letter"
          box={[1076.0067, 174, 168.6351, 218.0798]}
          matrix={[0.9962, 0.0872, -0.0872, 0.9962]}
          eager
        />
        <Artwork
          media={storefrontMotionMedia.wide}
          asset={a["heroLetters"][7]}
          motion="letter"
          box={[1203.9998, 140, 164, 230]}
          eager
        />
        <Artwork
          media={storefrontMotionMedia.wide}
          asset={a["heroLetters"][8]}
          motion="letter"
          box={[1367.756, 151.7422, 145.4536, 188.6344]}
          matrix={[0.9848, 0.1736, -0.1736, 0.9848]}
          eager
        />
        <DesignText
          box={[153.6591, 157.6383, 179, 39]}
          matrix={[0.966, 0.2586, -0.259, 0.9659]}
          font="modak"
          size="2.8vw"
          lineHeight="0.9"
          color="#cbce41"
          align="center"
          outline="#ffffff"
          outlineWidth="1vw"
        >
          {"PRESSED"}
        </DesignText>
        <DesignText
          box={[168.2689, 201.6044, 128, 39]}
          matrix={[0.966, 0.2586, -0.259, 0.9659]}
          font="modak"
          size="2.8vw"
          lineHeight="0.9"
          color="#cbce41"
          align="center"
          outline="#ffffff"
          outlineWidth="1vw"
        >
          {"FRESH"}
        </DesignText>
        <DesignText
          box={[1286.618, 369.068, 102, 39]}
          matrix={[0.966, -0.2586, 0.259, 0.9659]}
          font="modak"
          size="2.8vw"
          lineHeight="0.9"
          color="#cbce41"
          align="center"
          outline="#ffffff"
          outlineWidth="1vw"
        >
          {"PURE"}
        </DesignText>
        <DesignText
          box={[1295.1953, 406.8409, 105, 39]}
          matrix={[0.966, -0.2586, 0.259, 0.9659]}
          font="modak"
          size="2.8vw"
          lineHeight="0.9"
          color="#cbce41"
          align="center"
          outline="#ffffff"
          outlineWidth="1vw"
        >
          {"CANE"}
        </DesignText>
        <div data-motion="hero" style={positionStyle([441, 60, 664, 567])}>
          <Artwork
            asset={a["images"]["hero"]}
            box={[0, 0, 664, 567]}
            eager
            media={storefrontMotionMedia.wide}
          />
          <BannerEyes contained />
        </div>
        <h1 className="sr-only">Sweet Cane — pressed fresh, pure cane</h1>
      </Artboard>
      <MobileHero />
    </div>
  );
}
