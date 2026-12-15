import type { Locale } from "@/lib/storefront-locale";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { MediaImage } from "@/components/storefront/ui/media-image";
import { StickerSurface } from "@/components/storefront/motion/stickers/sticker-surface";
import { contactCopy } from "./contact-copy";
import { ContactForm } from "./contact-form";
import styles from "./contact-hero.module.css";

/** Figma Cane-Contact 691:2813. Mascot bounds include the complete illustrations. */
export function ContactHero({ locale }: { locale: Locale }) {
  const copy = contactCopy[locale];
  const sugarcane = a.images["contact-sugarcane"];
  const juice = a.images["contact-juice"];
  return (
    <section
      id="contact-hero"
      aria-labelledby="contact-title"
      className={styles.hero}
      data-header-tone="light"
    >
      <div className={styles.content}>
        <p className={styles.kicker} data-motion="pop">
          {copy.kicker}
        </p>
        <h1
          id="contact-title"
          className={styles.title}
          data-motion="pop"
          data-motion-delay="0.15"
          data-motion-origin="50% 90%"
        >
          {copy.question}
          <br />
          {copy.invitation}
        </h1>
        <ContactForm copy={copy.form} />
      </div>
      <div
        className={`${styles.mascot} ${styles.sugarcane}`}
        aria-hidden="true"
        data-motion="badge"
      >
        <StickerSurface scrollReveal={false}>
          <MediaImage
            src={sugarcane.src}
            width={sugarcane.width}
            height={sugarcane.height}
            media="(min-width: 48.0625rem)"
            alt=""
            sizes="27vw"
            loading="eager"
            className={styles.image}
          />
        </StickerSurface>
      </div>
      <div className={`${styles.mascot} ${styles.juice}`} aria-hidden="true" data-motion="badge">
        <StickerSurface scrollReveal={false}>
          <MediaImage
            src={juice.src}
            width={juice.width}
            height={juice.height}
            media="(min-width: 48.0625rem)"
            alt=""
            sizes="25vw"
            loading="eager"
            className={styles.image}
          />
        </StickerSurface>
      </div>
    </section>
  );
}
