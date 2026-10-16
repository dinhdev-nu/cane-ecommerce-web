import { createSitemap } from "@/config/storefront/metadata";
import { getStorefrontSite } from "@/config/storefront/site";

export default function sitemap() {
  return createSitemap(getStorefrontSite());
}
