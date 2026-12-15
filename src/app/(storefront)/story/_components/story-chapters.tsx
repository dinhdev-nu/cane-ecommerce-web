import type { Locale } from "@/lib/storefront-locale";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { storefrontAssets as assets } from "@/config/storefront/assets";
import { StoryTimelineMotion } from "./story-timeline-motion";
import { storyCopy } from "./story-copy";
import styles from "./our-story.module.css";

const chapters = [
  { id: "familiar", photo: assets.images["our-story-something-familiar"] },
  { id: "differentView", photo: assets.images["our-story-a-different-view"] },
  { id: "findingCane", photo: assets.images["our-story-finding-cane"] },
  { id: "people", photo: assets.images["our-story-the-people-behind"] },
  { id: "nextChapter", photo: assets.images["our-story-the-story-goes-on"] },
] as const;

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

export function StoryChapters({ locale }: { locale: Locale }) {
  const copy = storyCopy[locale];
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
            {copy.roots.heading[0]}
            <br /> {copy.roots.heading[1]}
          </h2>
          <p className={styles.copy} data-motion="lines" data-motion-delay="0.25">
            {copy.roots.body}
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
          {chapters.map(({ id, photo }) => {
            const chapter = copy.chapters[id];
            return (
              <li key={photo.src} className={styles.chapter} data-story-chapter>
                <div data-story-card>
                  <div className={styles.chapterContent}>
                    <h3 className={styles.chapterTitle} data-motion="inertia">
                      <span>
                        <span className={styles.chapterRevealText} data-story-title>
                          {chapter.title}
                        </span>
                      </span>
                    </h3>
                    <div className={styles.chapterPhotoFrame} data-story-photo>
                      <ResponsiveArtwork
                        asset={photo}
                        alt={chapter.alt}
                        sizes="(min-width: 64.0625rem) min(27vw, 37rem), 65vw"
                        className={styles.chapterPhoto}
                      />
                    </div>
                    <p className={styles.copy}>
                      <span className={styles.chapterRevealText} data-story-copy>
                        {chapter.body}
                      </span>
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </StoryTimelineMotion>
    </section>
  );
}
