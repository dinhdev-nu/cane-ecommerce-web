import { createRobots } from "@/config/storefront/metadata";
import { getStorefrontSite } from "@/config/storefront/site";

export default function robots() {
  return createRobots(getStorefrontSite());
}
