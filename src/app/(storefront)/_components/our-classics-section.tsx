import { MobileClassics } from "./mobile-classics";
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
        <div
          className={styles.classicRail}
          role="region"
          aria-label="Our classics; use left and right arrow keys to explore all nine products"
          tabIndex={0}
        >
          <div className={styles.classicTrack}>
            <div className={styles.classicItems}>
              <Artwork
                asset={a["decorations"]["sticker-01"]}
                box={[100.9951, 871.6303, 100.3657, 68.2707]}
                matrix={[0.9781, -0.2079, 0.2079, 0.9781]}
              />
              <DesignText
                box={[110.5511, 873.1773, 82, 60]}
                matrix={[0.9781, -0.2079, 0.2075, 0.9782]}
                font="chewy"
                size={32}
                lineHeight={29.7143}
                color="#07492f"
                align="center"
              >
                {"SWEET\nSNACK"}
              </DesignText>
              <Artwork
                asset={a["images"]["our-classics-product-02"]}
                box={[-2.256, 932.9394, 311.3207, 311.3207]}
              />
              <DesignText
                box={[18, 1222, 277.76, 68]}
                font="barlow"
                size={31}
                lineHeight={34}
                weight={700}
                color="#114f38"
                align="center"
              >
                {"ĐƯỜNG MÍA\nNGUYÊN CHẤT"}
              </DesignText>
              <Artwork
                asset={a["decorations"]["sticker-02"]}
                box={[398.4658, 867.6369, 112.4759, 68.2707]}
                matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
              />
              <DesignText
                box={[407.8507, 870.0108, 95, 60]}
                matrix={[0.9925, -0.1219, 0.1214, 0.9926]}
                font="chewy"
                size={32}
                lineHeight={29.7143}
                color="#07492f"
                align="center"
              >
                {"FRESH\n& COOL"}
              </DesignText>
              <Artwork
                asset={a["images"]["take-away-sa-pa-product"]}
                box={[320.0807, 958.7288, 274.5763, 256.9915]}
              />
              <DesignText
                box={[319.76, 1222, 277.76, 68]}
                font="barlow"
                size={31}
                lineHeight={34}
                weight={700}
                color="#114f38"
                align="center"
              >
                {"NƯỚC MÍA TƯƠI\nUỐNG LIỀN"}
              </DesignText>
              <Artwork
                asset={a["decorations"]["sticker-03"]}
                box={[714.1234, 865.1793, 85.8093, 68.2707]}
                matrix={[0.9945, -0.1045, 0.1045, 0.9945]}
              />
              <DesignText
                box={[723.4609, 867.7172, 68, 60]}
                matrix={[0.9945, -0.1045, 0.1042, 0.9946]}
                font="chewy"
                size={32}
                lineHeight={29.7143}
                color="#07492f"
                align="center"
              >
                {"RICH\nTASTE"}
              </DesignText>
              <Artwork
                asset={a["images"]["take-away-ha-noi-product"]}
                box={[601.4028, 953.3608, 314.1026, 262.5916]}
              />
              <DesignText
                box={[621.52, 1222, 277.76, 68]}
                font="barlow"
                size={31}
                lineHeight={34}
                weight={700}
                color="#114f38"
                align="center"
              >
                {"MẬT MÍA"}
              </DesignText>
              <Artwork
                asset={a["decorations"]["sticker-04"]}
                box={[991.9869, 864.1316, 136.8569, 68.2707]}
                matrix={[0.9986, -0.0523, 0.0523, 0.9986]}
              />
              <DesignText
                box={[1001.1853, 867.1544, 119, 60]}
                matrix={[0.9986, -0.0523, 0.0519, 0.9987]}
                font="chewy"
                size={32}
                lineHeight={29.7143}
                color="#07492f"
                align="center"
              >
                {"NATURAL\n& LIGHT"}
              </DesignText>
              <Artwork
                asset={a["images"]["take-away-can-tho-product"]}
                box={[945.4657, 941.9352, 232.9734, 291.1129]}
              />
              <DesignText
                box={[923.28, 1222, 277.76, 68]}
                font="barlow"
                size={31}
                lineHeight={34}
                weight={700}
                color="#114f38"
                align="center"
              >
                {"MÍA SẤY / TRÀ MÍA"}
              </DesignText>
              <Artwork
                asset={a["decorations"]["sticker-05"]}
                box={[1315.4163, 886.2113, 90.3808, 37.5564]}
                matrix={[0.9744, -0.225, 0.225, 0.9744]}
              />
              <DesignText
                box={[1324.9896, 887.5932, 73, 30]}
                matrix={[0.9744, -0.225, 0.2244, 0.9745]}
                font="chewy"
                size={32}
                lineHeight={29.7143}
                color="#07492f"
                align="center"
              >
                {"FRESH"}
              </DesignText>
              <Artwork
                asset={a["images"]["our-classics-product-03"]}
                box={[1286.2196, 944.2052, 159.8166, 283.9674]}
              />
              <DesignText
                box={[1225.04, 1222, 277.76, 68]}
                font="barlow"
                size={31}
                lineHeight={34}
                weight={700}
                color="#114f38"
                align="center"
              >
                {"NƯỚC MÍA"}
              </DesignText>
              <Artwork
                asset={a["decorations"]["sticker-06"]}
                box={[1610.4686, 867.0275, 102.4133, 68.2707]}
                matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
              />
              <DesignText
                box={[1619.8535, 869.4015, 85, 60]}
                matrix={[0.9925, -0.1219, 0.1214, 0.9926]}
                font="chewy"
                size={32}
                lineHeight={29.7143}
                color="#07492f"
                align="center"
              >
                {"SWEET\nCANDY"}
              </DesignText>
              <Artwork
                asset={a["images"]["our-classics-product-01"]}
                box={[1547.6187, 938.2519, 232.3944, 290.3894]}
              />
              <DesignText
                box={[1526.8, 1222, 277.76, 68]}
                font="barlow"
                size={31}
                lineHeight={34}
                weight={700}
                color="#114f38"
                align="center"
              >
                {"CANE CANDY"}
              </DesignText>
              <Artwork
                asset={a["decorations"]["sticker-07"]}
                box={[1914.2137, 866.7838, 98.7617, 68.2707]}
                matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
              />
              <DesignText
                box={[1923.5986, 869.1578, 81, 60]}
                matrix={[0.9925, -0.1219, 0.1214, 0.9926]}
                font="chewy"
                size={32}
                lineHeight={29.7143}
                color="#07492f"
                align="center"
              >
                {"TANGY\nFRESH"}
              </DesignText>
              <Artwork
                asset={a["images"]["our-classics-product-04"]}
                box={[1886.2205, 944.8853, 168.6935, 281.2717]}
              />
              <DesignText
                box={[1828.5601, 1222, 277.76, 68]}
                font="barlow"
                size={31}
                lineHeight={34}
                weight={700}
                color="#114f38"
                align="center"
              >
                {"GIẤM MÍA"}
              </DesignText>
              <Artwork
                asset={a["decorations"]["sticker-08"]}
                box={[2219.4476, 866.3573, 91.7466, 68.2707]}
                matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
              />
              <DesignText
                box={[2228.8325, 868.7312, 74, 60]}
                matrix={[0.9925, -0.1219, 0.1214, 0.9926]}
                font="chewy"
                size={32}
                lineHeight={29.7143}
                color="#07492f"
                align="center"
              >
                {"SWEET\nRICH"}
              </DesignText>
              <Artwork
                asset={a["images"]["take-away-da-nang-product"]}
                box={[2181.2672, 948.2756, 184.7042, 277.0563]}
              />
              <DesignText
                box={[2130.3201, 1222, 277.76, 68]}
                font="barlow"
                size={31}
                lineHeight={34}
                weight={700}
                color="#114f38"
                align="center"
              >
                {"SYRUP MÍA"}
              </DesignText>
              <Artwork
                asset={a["decorations"]["sticker-09"]}
                box={[2498.8753, 869.0993, 136.8569, 68.2707]}
                matrix={[0.9925, -0.1219, 0.1219, 0.9925]}
              />
              <DesignText
                box={[2508.2602, 871.4733, 119, 60]}
                matrix={[0.9925, -0.1219, 0.1214, 0.9926]}
                font="chewy"
                size={32}
                lineHeight={29.7143}
                color="#07492f"
                align="center"
              >
                {"PURE\nNATURAL"}
              </DesignText>
              <Artwork
                asset={a["images"]["take-away-hue-product"]}
                box={[2456.1035, 944.4262, 229.918, 287.2951]}
              />
              <DesignText
                box={[2432.0801, 1222, 277.76, 68]}
                font="barlow"
                size={31}
                lineHeight={34}
                weight={700}
                color="#114f38"
                align="center"
              >
                {"ĐƯỜNG MÍA THÔ"}
              </DesignText>
            </div>
          </div>
        </div>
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
