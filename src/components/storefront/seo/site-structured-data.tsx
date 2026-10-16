import {
  createSiteStructuredData,
  serializeStructuredData,
} from "@/config/storefront/metadata";
import { getStorefrontSite } from "@/config/storefront/site";

/** Server-rendered data only; no executable JavaScript or client dependency. */
export function SiteStructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeStructuredData(createSiteStructuredData(getStorefrontSite())),
      }}
    />
  );
}
