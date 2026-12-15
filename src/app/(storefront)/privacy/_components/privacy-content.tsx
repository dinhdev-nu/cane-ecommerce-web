import { localizedPath, type Locale } from "@/lib/storefront-locale";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { getStorefrontSite } from "@/config/storefront/site";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { ShopSupport } from "@/features/storefront/shop/components/shop-support";
import { privacyCopy } from "./privacy-copy";
import styles from "../privacy.module.css";

export function PrivacyContent({ locale }: { locale: Locale }) {
  const copy = privacyCopy[locale];
  return (
    <main
      id="main"
      data-page-path={localizedPath(storefrontRoutes.privacy, locale)}
      tabIndex={-1}
      className="storefront-main"
    >
      <StorefrontMotion>
        <article
          lang={locale}
          className={`${styles.policy} storefront-copyable`}
          aria-labelledby="privacy-title"
        >
          <h1 id="privacy-title" data-motion="pop">
            {copy.title}
          </h1>
          <p>{copy.intro}</p>

          <h2>{copy.usage.title}</h2>
          <p>{copy.usage.body}</p>

          <h2>{copy.storage.title}</h2>
          <p>{copy.storage.body}</p>

          <h2>{copy.retention.title}</h2>
          <p>{copy.retention.operational}</p>
          <p>{copy.retention.records}</p>

          <h2>{copy.contact.title}</h2>
          <p>{copy.contact.body}</p>
          <ShopSupport email={getStorefrontSite().supportEmail} />
        </article>
      </StorefrontMotion>
    </main>
  );
}
