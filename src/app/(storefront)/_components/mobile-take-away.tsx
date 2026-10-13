import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { journeyDestinations } from "./journey-destinations";
import styles from "./mobile-take-away.module.css";
export function MobileTakeAway() {
  return (
    <MobileStory
      tone="lime"
      kicker="TAKE AWAY"
      title={"GOODNESS THAT\nTRAVELS WITH\nYOU"}
      id="travel-mobile"
      className={styles.story}
    >
      <ResponsiveArtwork
        asset={a.decorations["take-away-top-wave"]}
        className={styles.wave}
      />
      <p data-motion="lines">
        Fresh cane juice, tea, candy, and pure flavor treats, packed with care
        for wherever your day takes you.
        <br />A little sunshine, ready to go.
      </p>
      <div className={styles.journey} data-mobile-journey>
        <svg
          className={styles.route}
          viewBox="0 0 2 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            data-mobile-journey-route
            d="M1 0 V100"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className={styles.flightSpace} aria-hidden="true" />
        {[0, 1, 2, 3].map((segment) => (
          <span key={segment} className={styles.flight} data-mobile-flight>
            <ResponsiveArtwork
              asset={a.images.plane}
              className={styles.plane}
              sizes="(min-width: 64.0625rem) 1px, 17vw"
            />
          </span>
        ))}
        <ol className={styles.destinations}>
          {journeyDestinations.map((item, index) => (
            <li key={item.name} data-mobile-journey-stop>
              <h3>{item.name}</h3>
              <div className={styles.pictures} data-mobile-journey-anchor>
                <ResponsiveArtwork
                  asset={item.product}
                  className={styles.product}
                  sizes="(min-width: 64.0625rem) 1px, 30vw"
                />
                <ResponsiveArtwork
                  asset={item.place}
                  alt={item.name}
                  className={styles.place}
                  sizes="(min-width: 64.0625rem) 1px, 78vw"
                />
                {item.desktop.extra ? (
                  <ResponsiveArtwork
                    asset={item.desktop.extra.asset}
                    className={styles.extra}
                    sizes="(min-width: 64.0625rem) 1px, 25vw"
                  />
                ) : null}
              </div>
              <ResponsiveArtwork
                asset={a.decorations["take-away-cloud"]}
                className={styles.cloud}
              />
              <ResponsiveArtwork
                asset={
                  index % 2
                    ? a.images["cane-06-cay-tan-tron"]
                    : a.images["cane-06-cay-dua"]
                }
                className={styles.tree}
                sizes="(min-width: 64.0625rem) 1px, 80px"
              />
              <div className={styles.ground}>
                <ResponsiveArtwork asset={a.decorations["take-away-grass"]} />
                <ResponsiveArtwork asset={a.decorations["take-away-rock"]} />
                <ResponsiveArtwork
                  asset={
                    a.decorations[
                      index % 2
                        ? "take-away-grass-light"
                        : "take-away-grass-dark"
                    ]
                  }
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </MobileStory>
  );
}
