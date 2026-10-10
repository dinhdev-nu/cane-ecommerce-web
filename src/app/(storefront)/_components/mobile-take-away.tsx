import Image from "next/image";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { journeyDestinations } from "./journey-destinations";
import styles from "./mobile-take-away.module.css";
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
        {journeyDestinations.map((item) => (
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
