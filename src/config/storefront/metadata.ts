import type { Metadata, MetadataRoute } from "next";
import { siteCopy, type localizedSite } from "./localized-site";
import { localizedPath, storefrontPathname, type Locale } from "@/lib/storefront-locale";

type StorefrontSite = ReturnType<typeof localizedSite> | import("./site").StorefrontSite;

export type StorefrontPage = keyof StorefrontSite["pages"];

export function pageAlternates(canonical: string) {
  const vi = storefrontPathname(canonical);
  return { canonical, languages: { vi, en: localizedPath(vi, "en") } };
}

export function createPrivacyMetadata(locale: Locale): Metadata {
  return {
    ...siteCopy[locale].privacy,
    alternates: pageAlternates(localizedPath("/privacy", locale)),
  };
}

export function createOrderMetadata(locale: Locale): Metadata {
  return {
    ...siteCopy[locale].order,
    robots: { index: false, follow: false, noarchive: true },
    referrer: "no-referrer",
    alternates: { canonical: null },
  };
}

export function createPageMetadata(page: StorefrontPage, site: StorefrontSite): Metadata {
  const content = site.pages[page];
  const title = page === "home" ? content.title : `${content.title} | ${site.name}`;
  return {
    title: page === "home" ? { absolute: title } : content.title,
    description: content.description,
    alternates: pageAlternates(content.path),
    openGraph: {
      type: "website",
      siteName: site.name,
      title,
      description: content.description,
      url: content.path,
      ...(site.locale ? { locale: site.locale } : {}),
      images: [{ ...site.images.share }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: content.description,
      images: [{ url: site.images.share.url, alt: site.images.share.alt }],
    },
  };
}

export function createRootMetadata(site: StorefrontSite): Metadata {
  return {
    ...createPageMetadata("home", site),
    metadataBase: site.url,
    applicationName: site.name,
    title: { default: site.pages.home.title, template: `%s | ${site.name}` },
    manifest: "/manifest.webmanifest",
    formatDetection: { telephone: false, address: false, email: false },
    robots: {
      index: site.indexable,
      follow: site.indexable,
      googleBot: {
        index: site.indexable,
        follow: site.indexable,
        ...(site.indexable
          ? {
              "max-video-preview": -1,
              "max-image-preview": "large" as const,
              "max-snippet": -1,
            }
          : {}),
      },
    },
  };
}

export function createNotFoundMetadata(site: StorefrontSite): Metadata {
  return {
    metadataBase: site.url,
    title: { absolute: site.notFound.title },
    description: site.notFound.description,
    manifest: "/manifest.webmanifest",
    robots: { index: false, follow: false },
  };
}

export function createRobots(site: StorefrontSite): MetadataRoute.Robots {
  return site.indexable
    ? {
        rules: { userAgent: "*", allow: "/" },
        sitemap: new URL("/sitemap.xml", site.url).href,
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}

export function createSitemap(site: StorefrontSite): MetadataRoute.Sitemap {
  // Do not advertise local/preview origins as public search destinations.
  if (!site.indexable) return [];
  return Object.values(site.pages).flatMap(({ path }) =>
    Object.values(pageAlternates(path).languages).map((href) => ({
      url: new URL(href, site.url).href,
    })),
  );
}

export function createSiteStructuredData(site: StorefrontSite) {
  const organizationId = new URL("/#organization", site.url).href;
  const profiles = Object.values(site.socialProfiles).filter((url): url is string => Boolean(url));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": new URL("/#website", site.url).href,
        url: new URL(site.pages.home.path, site.url).href,
        name: site.name,
        description: site.description,
        inLanguage: site.language,
        publisher: { "@id": organizationId },
      },
      {
        "@type": "Organization",
        "@id": organizationId,
        url: site.url.href,
        name: site.name,
        description: site.description,
        logo: new URL(site.images.logo, site.url).href,
        ...(profiles.length ? { sameAs: profiles } : {}),
      },
    ],
  };
}

export function serializeStructuredData(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
