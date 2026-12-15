import type { Locale } from "@/lib/storefront-locale";
import { homeCopy } from "./home-copy";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { journeyDestinations } from "./journey-destinations";
import styles from "./mobile-take-away.module.css";
export function MobileTakeAway({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].travel;
  return (
    <MobileStory
      tone="lime"
      kicker={copy.kicker}
      title={copy.mobileHeading}
      id="travel-mobile"
      className={styles.story}
    >
      <ResponsiveArtwork asset={a.decorations["take-away-top-wave"]} className={styles.wave} />
      <p data-motion="lines">
        {copy.description.join(" ")}
        <br />
        {copy.tagline}
        <br />
        {copy.pickup}
      </p>
      <div className={styles.journey} data-mobile-journey>
        <svg
          className={styles.route}
          viewBox="0 0 6 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            data-mobile-journey-route
            d="M3 0 V1000"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeDasharray="10 14"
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
          {journeyDestinations[locale].map((item, index) => (
            <li key={item.name} data-mobile-journey-stop>
              <h3>{item.name}</h3>
              <div className={styles.pictures}>
                <ResponsiveArtwork
                  asset={item.product}
                  className={styles.product}
                  sizes="(min-width: 64.0625rem) 1px, 18vw"
                />
                <ResponsiveArtwork
                  asset={item.place}
                  alt={item.name}
                  className={styles.place}
                  sizes="(min-width: 64.0625rem) 1px, 70.2vw"
                />
                {item.desktop.extra ? (
                  <ResponsiveArtwork
                    asset={item.desktop.extra.asset}
                    className={styles.extra}
                    sizes="(min-width: 64.0625rem) 1px, 15vw"
                  />
                ) : null}
              </div>
              <ResponsiveArtwork
                asset={a.decorations["take-away-cloud"]}
                className={styles.cloud}
              />
              <ResponsiveArtwork
                asset={index % 2 ? a.images["cane-06-cay-tan-tron"] : a.images["cane-06-cay-dua"]}
                className={styles.tree}
                sizes="(min-width: 64.0625rem) 1px, 80px"
              />
              <div className={styles.ground}>
                <ResponsiveArtwork asset={a.decorations["take-away-grass"]} />
                <ResponsiveArtwork asset={a.decorations["take-away-rock"]} />
                <ResponsiveArtwork
                  asset={
                    a.decorations[index % 2 ? "take-away-grass-light" : "take-away-grass-dark"]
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
