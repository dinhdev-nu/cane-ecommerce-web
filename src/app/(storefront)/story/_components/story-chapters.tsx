import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { storefrontAssets as assets } from "@/config/storefront/assets";
import { StoryTimelineMotion } from "./story-timeline-motion";
import styles from "./our-story.module.css";

const chapters = [
  {
    title: "Something Familiar",
    copy: "A cooling sip. A familiar sweetness. Sugarcane has a place in everyday life.",
    photo: assets.images["our-story-something-familiar"],
    alt: "Hands holding a bundle of freshly cut sugarcane",
  },
  {
    title: "A Different View",
    copy: "We look at that familiar stalk and ask: What else could it become?",
    photo: assets.images["our-story-a-different-view"],
    alt: "A grower examining the cut end of a purple sugarcane stalk",
  },
  {
    title: "Finding CANE",
    copy: "Try, taste, adjust. Then try again. Ideas become flavours we want to share.",
    photo: assets.images["our-story-finding-cane"],
    alt: "Three sugarcane drinks being poured for a tasting",
  },
  {
    title: "The People Behind",
    copy: "Behind every pack, there are people. Working together, caring for the details.",
    photo: assets.images["our-story-the-people-behind"],
    alt: "Two people filling CANE tea pouches by hand",
  },
  {
    title: "The Story Goes On",
    copy: "To bring a little joy to each day, and keep finding what CANE can become.",
    photo: assets.images["our-story-the-story-goes-on"],
    alt: "Two people sharing drinks at a table outdoors",
  },
];

const trailArt = [
  { asset: assets.images["purple-cane"], className: styles.trailCane, size: "min(10vw, 176px)" },
  { asset: assets.images.kumquat, className: styles.trailKumquat, size: "min(8vw, 144px)" },
  {
    asset: assets.images["take-away-da-nang-product"],
    className: styles.trailSyrup,
    size: "min(5.5vw, 96px)",
  },
  {
    asset: assets.images["peeled-cane-segments-gen-from-reference"],
    className: styles.trailPeeledCane,
    size: "min(9vw, 160px)",
  },
];

export function StoryChapters() {
  return (
    <section aria-labelledby="story-roots" className={styles.roots}>
      <ResponsiveArtwork asset={assets.decorations["contact-wave"]} className={styles.rootsWave} />
      <StoryTimelineMotion className={styles.timeline}>
        <div className={styles.rootsIntro}>
          <h2
            id="story-roots"
            className={`${styles.heading} ${styles.outlined}`}
            data-motion="pop"
            data-motion-start="top 86%"
          >
            How CANE
            <br /> Takes Root.
          </h2>
          <p className={styles.copy} data-motion="lines" data-motion-delay="0.25">
            A familiar plant. A different way to see it. This is how our story takes shape.
          </p>
        </div>
        <svg
          className={styles.trail}
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
          data-story-trail
        >
          <path d="M 770 85 C 630 120 170 130 170 275" vectorEffect="non-scaling-stroke" />
          <path d="M 170 275 C 170 420 830 305 830 475" vectorEffect="non-scaling-stroke" />
          <path d="M 830 475 C 830 645 160 530 160 675" vectorEffect="non-scaling-stroke" />
          <path d="M 160 675 C 160 820 440 845 825 885" vectorEffect="non-scaling-stroke" />
        </svg>
        {trailArt.map(({ asset, className, size }) => (
          <span key={asset.src} className={`${styles.trailArt} ${className}`} data-story-art>
            <ResponsiveArtwork asset={asset} sizes={`(min-width: 64.0625rem) ${size}, 15vw`} />
          </span>
        ))}
        <ol role="list" className={styles.chapters}>
          {chapters.map(({ title, copy, photo, alt }) => (
            <li key={title} className={styles.chapter} data-story-chapter>
              <div data-story-card>
                <div className={styles.chapterContent}>
                  <h3 className={styles.chapterTitle} data-motion="inertia">
                    <span>
                      <span className={styles.chapterRevealText} data-story-title>
                        {title}
                      </span>
                    </span>
                  </h3>
                  <div className={styles.chapterPhotoFrame} data-story-photo>
                    <ResponsiveArtwork
                      asset={photo}
                      alt={alt}
                      sizes="(min-width: 64.0625rem) min(27vw, 37rem), 65vw"
                      className={styles.chapterPhoto}
                    />
                  </div>
                  <p className={styles.copy}>
                    <span className={styles.chapterRevealText} data-story-copy>
                      {copy}
                    </span>
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </StoryTimelineMotion>
    </section>
  );
}
