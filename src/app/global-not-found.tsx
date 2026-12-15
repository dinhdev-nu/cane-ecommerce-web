import { createNotFoundMetadata } from "@/config/storefront/metadata";
import { localizedSite } from "@/config/storefront/localized-site";
import { storefrontNotFoundFontVariables } from "@/config/storefront/fonts";
import { MotionPrepaint } from "@/components/storefront/motion/scene/motion-prepaint";
import { MissingContent } from "./_components/missing-content";
import "@/styles/storefront/globals.css";
import styles from "./_components/storefront-not-found.module.css";

export const metadata = createNotFoundMetadata(localizedSite("vi"));

export default function GlobalNotFound() {
  return (
    <html
      lang="vi"
      data-cane-area="storefront"
      data-scroll-behavior="smooth"
      className={storefrontNotFoundFontVariables}
      suppressHydrationWarning
    >
      <head>
        <MotionPrepaint />
      </head>
      <body className={styles.document}>
        <MissingContent />
      </body>
    </html>
  );
}
