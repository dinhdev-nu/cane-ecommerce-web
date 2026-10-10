import { MobileTakeAway } from "./mobile-take-away";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { Artboard } from "@/components/storefront/ui/artboard";
import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignText } from "@/components/storefront/ui/design-text";
import { DesignShape } from "@/components/storefront/ui/design-shape";
import styles from "@/styles/storefront/sections.module.css";

// Approved Figma section 259:107. Art is positioned in this section's local space.
export function TakeAwaySection() {
  return (
    <div id="takeAway">
      <Artboard
        height={3250}
        label="Take away"
        className={styles.takeAway}
        background="#dee95a"
      >
        <Artwork
          asset={a["images"]["plane"]}
          box={[427.46, 284.2603, 230.4, 243.6777]}
          matrix={[0.4464, -0.8948, 0.8948, 0.4464]}
          fit="cover"
        />
        <Artwork
          asset={a["decorations"]["take-away-top-wave"]}
          box={[0, 0, 1520.8, 300]}
        />
        <Artwork
          asset={a["decorations"]["take-away-route"]}
          box={[0, 0, 1520.8, 3250]}
        />
        <Artwork
          asset={a["decorations"]["take-away-cloud"]}
          box={[87, 1572.0811, 203.5, 73.7]}
        />
        <Artwork
          asset={a["decorations"]["take-away-cloud"]}
          box={[1115, 1823.2729, 138.75, 50.25]}
        />
        <Artwork
          asset={a["decorations"]["take-away-cloud"]}
          box={[95, 2423.7483, 157.25, 56.95]}
        />
        <Artwork
          asset={a["decorations"]["take-away-cloud"]}
          box={[654, 1793.2954, 111, 40.2]}
        />
        <Artwork
          asset={a["decorations"]["take-away-cloud"]}
          box={[1197, 2671.0774, 111, 40.2]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass"]}
          box={[1169, 1179.3624, 56, 37]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass"]}
          box={[118, 2305.5388, 56, 37]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass"]}
          box={[771, 1714.6716, 56, 37]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass"]}
          box={[1360, 2531.9072, 56, 37]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass"]}
          box={[512, 2878.302, 56, 37]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass"]}
          box={[698, 3136.8745, 56, 37]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass"]}
          box={[1112, 2951.0254, 56, 37]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass"]}
          box={[369, 1424.771, 56, 37]}
        />
        <Artwork
          asset={a["decorations"]["take-away-rock"]}
          box={[202, 1429.1538, 70, 42]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass-light"]}
          box={[162, 1259.4247, 40, 26]}
        />
        <Artwork
          asset={a["decorations"]["take-away-grass-dark"]}
          box={[162, 1259.4247, 56, 37]}
        />
        <Artwork
          asset={a["images"]["cane-06-cay-tan-tron"]}
          box={[60.5402, 1368.8615, 86.6372, 90.5207]}
        />
        <Artwork
          asset={a["images"]["cane-06-cay-dua"]}
          box={[152, 1070.283, 191.3684, 204.7895]}
        />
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
          {"Fresh cane juice, tea, candy, and pure flavor treats,"}
        </DesignText>
        <DesignText
          box={[76.35, 858.2002, 406, 31]}
          font="mouse"
          size={27.6}
          lineHeight={30.41}
          color="#064d31"
          align="left"
        >
          {"packed with care for wherever your day takes you."}
        </DesignText>
        <DesignText
          box={[76.35, 889.2002, 233, 31]}
          font="mouse"
          size={27.6}
          lineHeight={30.41}
          color="#064d31"
          align="left"
        >
          {"A little sunshine, ready to go."}
        </DesignText>
        <DesignText
          box={[109.9996, 366.309, 225, 39]}
          matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
          font="modak"
          size={43}
          lineHeight={38.71}
          color="#064d31"
          align="left"
          outline="#ffffff"
          outlineWidth={15.36}
        >
          {"TAKE AWAY"}
        </DesignText>
        <DesignText
          box={[56.9996, 405.2001, 1169, 392]}
          font="mouse"
          size={230.4}
          lineHeight={195.84}
          color="#064d31"
          align="left"
          outline="#ffffff"
          outlineWidth={15.36}
          as="h2"
        >
          {"GOODNESS THAT\nTRAVELS WITH YOU"}
        </DesignText>
        <Artwork
          asset={a["images"]["cane-06-sa-pa"]}
          box={[1042.9282, 735.8349, 450.4775, 337.8581]}
        />
        <Artwork
          asset={a["images"]["take-away-sa-pa-product"]}
          box={[1031, 946.2002, 206, 193]}
          fit="cover"
        />
        <DesignShape
          box={[1158, 758, 116.9, 56.2]}
          matrix={[0.9945, -0.1045, 0.1045, 0.9945]}
          color="#ffffff"
          radius={16.149999618530273}
        />
        <DesignText
          box={[1172.9041, 761.5615, 88, 46]}
          matrix={[0.9945, -0.1045, 0.1045, 0.9945]}
          font="barlow"
          size={41.65}
          lineHeight={45.9}
          weight={800}
          color="#064d31"
          align="left"
        >
          {"SA PA"}
        </DesignText>
        <Artwork
          asset={a["images"]["cane-06-ha-noi"]}
          box={[315.9145, 1097.9901, 433.1712, 324.8784]}
        />
        <Artwork
          asset={a["images"]["take-away-ha-noi-product"]}
          box={[152, 1232.2002, 206, 172]}
          fit="cover"
        />
        <DesignShape
          box={[385, 1115, 130.9, 56.2]}
          matrix={[0.9976, -0.0698, 0.0698, 0.9976]}
          color="#ffffff"
          radius={16.149999618530273}
        />
        <DesignText
          box={[399.7704, 1119.0794, 102, 46]}
          matrix={[0.9976, -0.0698, 0.0698, 0.9976]}
          font="barlow"
          size={41.65}
          lineHeight={45.9}
          weight={800}
          color="#064d31"
          align="left"
        >
          {"HÀ NỘI"}
        </DesignText>
        <Artwork
          asset={a["images"]["cane-06-hue"]}
          box={[1052.4489, 1446.3291, 425.1022, 212.5511]}
        />
        <Artwork
          asset={a["images"]["take-away-hue-product"]}
          box={[898, 1520.2002, 160, 199]}
          fit="cover"
        />
        <Artwork
          asset={a["images"]["cane-06-bat-duong"]}
          box={[987.5828, 1609.358, 169.8592, 127.3944]}
        />
        <DesignShape
          box={[1100, 1450, 87.9, 56.2]}
          matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
          color="#ffffff"
          radius={16.149999618530273}
        />
        <DesignText
          box={[1114.9638, 1453.3008, 59, 46]}
          matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
          font="barlow"
          size={41.65}
          lineHeight={45.9}
          weight={800}
          color="#064d31"
          align="left"
        >
          {"HUẾ"}
        </DesignText>
        <Artwork
          asset={a["images"]["cane-06-da-nang"]}
          box={[229.6899, 1781.8297, 526.3888, 263.1944]}
        />
        <Artwork
          asset={a["images"]["take-away-da-nang-product"]}
          box={[76.3963, 1881.159, 123.17, 184.636]}
        />
        <DesignShape
          box={[136, 1800, 163.9, 56.2]}
          matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
          color="#ffffff"
          radius={16.149999618530273}
        />
        <DesignText
          box={[150.9638, 1803.3008, 135, 46]}
          matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
          font="barlow"
          size={41.65}
          lineHeight={45.9}
          weight={800}
          color="#064d31"
          align="left"
        >
          {"ĐÀ NẴNG"}
        </DesignText>
        <Artwork
          asset={a["images"]["cane-06-nha-trang"]}
          box={[1058.6735, 2194.3148, 422.6535, 211.3267]}
        />
        <Artwork
          asset={a["images"]["sugar-cubes-and-leaves"]}
          box={[943, 2315.2002, 215, 136]}
        />
        <DesignShape
          box={[1070, 2150, 203.9, 56.2]}
          matrix={[0.9945, -0.1045, 0.1045, 0.9945]}
          color="#ffffff"
          radius={16.149999618530273}
        />
        <DesignText
          box={[1084.9041, 2153.5615, 175, 46]}
          matrix={[0.9945, -0.1045, 0.1045, 0.9945]}
          font="barlow"
          size={41.65}
          lineHeight={45.9}
          weight={800}
          color="#064d31"
          align="left"
        >
          {"NHA TRANG"}
        </DesignText>
        <Artwork
          asset={a["images"]["cane-06-tp-ho-chi-minh"]}
          box={[202.4035, 2557.6685, 555.1924, 277.5962]}
        />
        <Artwork
          asset={a["images"]["take-away-ho-chi-minh-product"]}
          box={[59, 2640.2002, 158, 210]}
        />
        <DesignShape
          box={[308, 2540.5492, 267.9, 56.2]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
          color="#ffffff"
          radius={16.149999618530273}
        />
        <DesignText
          box={[322.8393, 2544.3705, 239, 46]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
          font="barlow"
          size={41.65}
          lineHeight={45.9}
          weight={800}
          color="#064d31"
          align="left"
        >
          {"TP. HỒ CHÍ MINH"}
        </DesignText>
        <Artwork
          asset={a["images"]["cane-06-can-tho"]}
          box={[806.122, 2924.3427, 483.8465, 241.9233]}
        />
        <Artwork
          asset={a["images"]["take-away-can-tho-product"]}
          box={[648, 2969.2002, 172, 215]}
          fit="cover"
        />
        <DesignShape
          box={[891, 2909.1364, 159.9, 56.2]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
          color="#ffffff"
          radius={16.149999618530273}
        />
        <DesignText
          box={[905.8393, 2912.9577, 131, 46]}
          matrix={[0.9962, -0.0872, 0.0872, 0.9962]}
          font="barlow"
          size={41.65}
          lineHeight={45.9}
          weight={800}
          color="#064d31"
          align="left"
        >
          {"CẦN THƠ"}
        </DesignText>
      </Artboard>
      <MobileTakeAway />
    </div>
  );
}
