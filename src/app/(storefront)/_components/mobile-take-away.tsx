import Image from "next/image";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { storefrontAssets as a } from "@/config/storefront/assets";
import styles from "./mobile-take-away.module.css";
const destinations = [
  {
    name: "SA PA",
    place: a.images["cane-06-sa-pa"],
    product: a.images["take-away-sa-pa-product"],
  },
  {
    name: "HÀ NỘI",
    place: a.images["cane-06-ha-noi"],
    product: a.images["take-away-ha-noi-product"],
  },
  {
    name: "HUẾ",
    place: a.images["cane-06-hue"],
    product: a.images["take-away-hue-product"],
  },
  {
    name: "ĐÀ NẴNG",
    place: a.images["cane-06-da-nang"],
    product: a.images["take-away-da-nang-product"],
  },
  {
    name: "NHA TRANG",
    place: a.images["cane-06-nha-trang"],
    product: a.images["sugar-cubes-and-leaves"],
  },
  {
    name: "TP. HỒ CHÍ MINH",
    place: a.images["cane-06-tp-ho-chi-minh"],
    product: a.images["take-away-ho-chi-minh-product"],
  },
  {
    name: "CẦN THƠ",
    place: a.images["cane-06-can-tho"],
    product: a.images["take-away-can-tho-product"],
  },
];
export function MobileTakeAway() {
  return (
    <MobileStory
      tone="lime"
      kicker="TAKE AWAY"
      title={"GOODNESS THAT\nTRAVELS WITH YOU"}
      id="travel-mobile"
    >
      <p>
        Fresh cane juice, tea, candy, and pure flavor treats, packed with care
        for wherever your day takes you.
        <br />A little sunshine, ready to go.
      </p>
      <ol className={styles.destinations}>
        {destinations.map((item) => (
          <li key={item.name}>
            <h3>{item.name}</h3>
            <div className={styles.pictures}>
              <Image
                src={item.product.src}
                alt=""
                width={item.product.width}
                height={item.product.height}
                sizes="30vw"
                className={styles.product}
              />
              <Image
                src={item.place.src}
                alt={item.name}
                width={item.place.width}
                height={item.place.height}
                sizes="70vw"
                className={styles.place}
              />
            </div>
          </li>
        ))}
      </ol>
    </MobileStory>
  );
}
