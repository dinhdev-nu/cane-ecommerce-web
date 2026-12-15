import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import { MobileTakeAway } from "./mobile-take-away";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard, DESIGN_WIDTH } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { journeyDestinations, journeyDesktopRoute } from "./journey-destinations";
import { JourneyStop } from "./journey-stop";
import { JourneyMotion } from "./journey-motion";
import styles from "@/styles/storefront/sections.module.css";
import sceneStyles from "./take-away-section.module.css";

const DESKTOP_HEIGHT = 3100;

// Approved Figma section 259:107. Art is positioned in this section's local space.
export function TakeAwaySection({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].travel;
  return (
    <JourneyMotion>
      <Artboard
        id="travel-desktop"
        height={DESKTOP_HEIGHT}
        label={copy.label}
        className={`${styles.takeAway} ${sceneStyles.scene}`}
        background="#dee95a"
      >
        <Artwork
          asset={a["images"]["plane"]}
          box={[427.46, 284.2603, 230.4, 243.6777]}
          matrix={[0.4464, -0.8948, 0.8948, 0.4464]}
          fit="cover"
          className="journey-plane"
        />
        <Artwork
          asset={a["decorations"]["take-away-top-wave"]}
          box={[0, 0, 1520.8, 300]}
          className={sceneStyles.departureWave}
        />
        <svg
          className={sceneStyles.route}
          viewBox={`0 0 ${DESIGN_WIDTH} ${DESKTOP_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <path data-journey-route d={journeyDesktopRoute} />
        </svg>
        <Artwork asset={a["decorations"]["take-away-cloud"]} box={[87, 1572.0811, 203.5, 73.7]} />
        <Artwork
          asset={a["decorations"]["take-away-cloud"]}
          box={[1115, 1823.2729, 138.75, 50.25]}
        />
        <Artwork asset={a["decorations"]["take-away-cloud"]} box={[95, 2423.7483, 157.25, 56.95]} />
        <Artwork asset={a["decorations"]["take-away-cloud"]} box={[654, 1793.2954, 111, 40.2]} />
        <Artwork asset={a["decorations"]["take-away-cloud"]} box={[1197, 2671.0774, 111, 40.2]} />
        <Artwork asset={a["decorations"]["take-away-grass"]} box={[1169, 1179.3624, 56, 37]} />
        <Artwork asset={a["decorations"]["take-away-grass"]} box={[118, 2305.5388, 56, 37]} />
        <Artwork asset={a["decorations"]["take-away-grass"]} box={[771, 1714.6716, 56, 37]} />
        <Artwork asset={a["decorations"]["take-away-grass"]} box={[1360, 2531.9072, 56, 37]} />
        <Artwork asset={a["decorations"]["take-away-grass"]} box={[512, 2878.302, 56, 37]} />
        <Artwork asset={a["decorations"]["take-away-grass"]} box={[698, 3136.8745, 56, 37]} />
        <Artwork asset={a["decorations"]["take-away-grass"]} box={[1112, 2951.0254, 56, 37]} />
        <Artwork asset={a["decorations"]["take-away-grass"]} box={[369, 1424.771, 56, 37]} />
        <Artwork asset={a["decorations"]["take-away-rock"]} box={[202, 1429.1538, 70, 42]} />
        <Artwork asset={a["decorations"]["take-away-grass-light"]} box={[162, 1259.4247, 40, 26]} />
        <Artwork asset={a["decorations"]["take-away-grass-dark"]} box={[162, 1259.4247, 56, 37]} />
        <Artwork
          asset={a["images"]["cane-06-cay-tan-tron"]}
          box={[60.5402, 1368.8615, 86.6372, 90.5207]}
        />
        <Artwork asset={a["images"]["cane-06-cay-dua"]} box={[152, 1070.283, 191.3684, 204.7895]} />
        <Artwork
          asset={a["images"]["cane-06-cay-dua"]}
          box={[1325.118, 1317.7676, 181.47, 194.1969]}
        />
        <Artwork
          asset={a["images"]["cane-06-cay-dua"]}
          box={[38.5372, 1723.1864, 173.7713, 185.9583]}
        />
        <Artwork
          asset={a["images"]["cane-06-cay-tan-tron"]}
          box={[1291.3239, 1087.5821, 92.0521, 96.1783]}
        />
        <Artwork
          asset={a["images"]["cane-06-cay-tan-tron"]}
          box={[512.4104, 1543.953, 89.8861, 93.9153]}
        />
        <Artwork
          asset={a["images"]["cane-06-cay-tan-tron"]}
          box={[1396.6267, 1896.9182, 84.4713, 88.2577]}
        />
        <Artwork
          asset={a["images"]["cane-06-cay-tan-tron"]}
          box={[176.4537, 2157.8112, 88.8032, 92.7838]}
        />
        <Artwork
          asset={a["images"]["cane-06-cay-tan-tron"]}
          box={[1116.1509, 2519.1482, 96.3839, 100.7043]}
        />
        <DesignText
          box={[76.35, 827.2002, 408, 31]}
          font="mouse"
          size={27.6}
          lineHeight={30.41}
          color="#064d31"
          align="left"
        >
          {copy.description[0]}
        </DesignText>
        <DesignText
          box={[76.35, 858.2002, 406, 31]}
          font="mouse"
          size={27.6}
          lineHeight={30.41}
          color="#064d31"
          align="left"
        >
          {copy.description[1]}
        </DesignText>
        <DesignText
          box={[76.35, 889.2002, 233, 31]}
          font="mouse"
          size={27.6}
          lineHeight={30.41}
          color="#064d31"
          align="left"
        >
          {copy.tagline}
        </DesignText>
        <DesignText box={[76.35, 927, 406, 31]} size={27.6} lineHeight={30.41}>
          {copy.pickup}
        </DesignText>
        <DesignText
          box={[109.9996, 366.309, 225, 39]}
          matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
          font="modak"
          size="2.8vw"
          lineHeight="0.9"
          color="#064d31"
          align="left"
          outline="#ffffff"
          outlineWidth="1vw"
        >
          {copy.kicker}
        </DesignText>
        <DesignText
          box={[56.9996, locale === "vi" ? 368 : 405.2001, 1169, 392]}
          font="mouse"
          size={locale === "vi" ? "13.6vw" : "15vw"}
          lineHeight={locale === "vi" ? "1.12" : "0.85"}
          color="#ffffff"
          align="left"
          outline="rgb(222 233 90 / 30%)"
          outlineWidth="1vw"
          as="h2"
        >
          {copy.heading}
        </DesignText>
        {journeyDestinations[locale].map((destination) => (
          <JourneyStop key={destination.name} destination={destination} />
        ))}
      </Artboard>
      <MobileTakeAway locale={locale} />
    </JourneyMotion>
  );
}
