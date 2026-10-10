import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { AnimatedEyes } from "@/components/storefront/motion/eyes/animated-eyes";
export function MobileFreshlyPressed() {
  return (
    <MobileStory
      tone="green"
      kicker="GOODNESS IN EVERY SIP"
      title={"SWEET THAT\nFEELS GOOD"}
    >
      <Artboard height={640}>
        <Artwork
          asset={a.images["freshly-pressed-mascot"]}
          box={[280, 0, 960, 640]}
        />
        <Artwork
          asset={a.decorations["freshly-pressed-hand-left"]}
          box={[583, 274, 121.68, 140.76]}
          matrix={[0.9781, -0.2079, 0.2079, 0.9781]}
        />
        <Artwork
          asset={a.decorations["freshly-pressed-hand-right"]}
          box={[855, 254, 123.21, 140.37]}
          matrix={[0.9781, 0.2079, -0.2079, 0.9781]}
        />
        <AnimatedEyes box={[0, -492, 1520.8, 1235]} />
      </Artboard>
      <p>
        ONE CANE · MANY GOODNESS
        <br />
        CLEAN SYRUP · SWEET TREATS
      </p>
    </MobileStory>
  );
}
