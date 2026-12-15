import { createSiteStructuredData, serializeStructuredData } from "@/config/storefront/metadata";
import { localizedSite } from "@/config/storefront/localized-site";
import type { Locale } from "@/lib/storefront-locale";

/** Server-rendered data only; no executable JavaScript or client dependency. */
export function SiteStructuredData({ locale }: { locale: Locale }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeStructuredData(createSiteStructuredData(localizedSite(locale))),
      }}
    />
  );
}
