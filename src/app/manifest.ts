import type { MetadataRoute } from "next";
import { storefrontBrand } from "@/config/storefront/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: storefrontBrand.name,
    short_name: storefrontBrand.name,
    description: storefrontBrand.description,
    lang: storefrontBrand.language,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: storefrontBrand.colors.cream,
    theme_color: storefrontBrand.colors.green,
    icons: [
      { src: "/seo/cane-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: storefrontBrand.images.logo, sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
