import assert from "node:assert/strict";
import test from "node:test";
import { getStorefrontSite } from "../../../src/config/storefront/site.ts";
import { registerHooks } from "node:module";

// Resolve the storefront alias for Node's native TypeScript test runner.
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./localized-site" || specifier === "./site")
      return next(`${specifier}.ts`, context);
    if (specifier === "@/lib/storefront-locale")
      return {
        url: new URL("../../../src/lib/storefront-locale.ts", import.meta.url).href,
        shortCircuit: true,
      };
    return next(specifier, context);
  },
});
const {
  pageAlternates,
  createNotFoundMetadata,
  createPageMetadata,
  createOrderMetadata,
  createPrivacyMetadata,
  createRobots,
  createRootMetadata,
  createSiteStructuredData,
  createSitemap,
  serializeStructuredData,
} = await import("../../../src/config/storefront/metadata.ts");
const { siteCopy } = await import("../../../src/config/storefront/localized-site.ts");
hook.deregister();

const publicEnvironment = {
  // Reserved documentation origin, never used as the application's domain.
  NEXT_PUBLIC_SITE_URL: "https://example.com",
  SITE_ENV: "production",
  NODE_ENV: "production",
};

test("a local production build remains non-indexable", () => {
  const site = getStorefrontSite({
    NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    SITE_ENV: "local",
    NODE_ENV: "production",
  });
  assert.equal(site.indexable, false);
  assert.equal(site.url.origin, "http://localhost:3000");
});

test("indexing requires explicit production deployment and production runtime", () => {
  assert.equal(getStorefrontSite(publicEnvironment).indexable, true);
  for (const override of [
    { SITE_ENV: undefined },
    { SITE_ENV: "local" },
    { SITE_ENV: "preview" },
    { NODE_ENV: "development" },
    { VERCEL_ENV: "preview" },
    { VERCEL_ENV: "development" },
  ]) {
    assert.equal(getStorefrontSite({ ...publicEnvironment, ...override }).indexable, false);
  }
});

test("production cannot publish localhost or private network canonicals", () => {
  for (const origin of [
    "http://example.com",
    "https://localhost",
    "https://preview.localhost",
    "https://127.0.0.1",
    "https://[::1]",
    "https://192.168.1.10",
    "https://10.1.2.3",
    "https://172.16.0.1",
  ]) {
    assert.throws(
      () => getStorefrontSite({ ...publicEnvironment, NEXT_PUBLIC_SITE_URL: origin }),
      /public HTTPS origin/,
    );
  }
});

test("missing and malformed origins fail instead of guessing a domain", () => {
  assert.throws(() => getStorefrontSite({}), /NEXT_PUBLIC_SITE_URL is required/);
  for (const origin of [
    "not-a-url",
    "ftp://example.com",
    "https://example.com/store",
    "https://example.com?preview=true",
    "https://example.com/#home",
    "https://username:password@example.com",
  ]) {
    assert.throws(
      () => getStorefrontSite({ ...publicEnvironment, NEXT_PUBLIC_SITE_URL: origin }),
      /HTTP\(S\) origin/,
    );
  }
});

test("deployment typos cannot accidentally enable indexing", () => {
  assert.throws(() => getStorefrontSite({ ...publicEnvironment, SITE_ENV: "prod" }), /SITE_ENV/);
});

test("site identities use the configured origin and unconfirmed socials remain empty", () => {
  const site = getStorefrontSite({
    ...publicEnvironment,
    NEXT_PUBLIC_SITE_URL: "https://example.com/",
  });
  assert.equal(site.url.href, "https://example.com/");
  assert.equal(site.language, "en");
  assert.deepEqual(Object.values(site.socialProfiles), [null, null, null]);
});

test("local and preview builds block crawling and publish no sitemap URLs", () => {
  for (const SITE_ENV of ["local", "preview"]) {
    const site = getStorefrontSite({ ...publicEnvironment, SITE_ENV });
    const metadata = createRootMetadata(site);
    assert.equal(metadata.robots.index, false);
    assert.equal(metadata.robots.googleBot.index, false);
    assert.deepEqual(createRobots(site).rules, { userAgent: "*", disallow: "/" });
    assert.deepEqual(createSitemap(site), []);
  }
});

test("public SEO emits the indexable storefront routes using the configured origin", () => {
  const site = getStorefrontSite(publicEnvironment);
  assert.equal(createRootMetadata(site).robots.index, true);
  assert.deepEqual(
    createSitemap(site).map((entry) => entry.url),
    [
      "https://example.com/",
      "https://example.com/en",
      "https://example.com/products",
      "https://example.com/en/products",
      "https://example.com/contact",
      "https://example.com/en/contact",
      "https://example.com/story",
      "https://example.com/en/story",
    ],
  );
  assert.equal(createRobots(site).sitemap, "https://example.com/sitemap.xml");
  assert.deepEqual(createRobots(site).rules, { userAgent: "*", allow: "/" });
});

test("public pages link both languages and preserve their own canonical URL", () => {
  const site = getStorefrontSite(publicEnvironment);
  for (const [vi, en] of [
    ["/", "/en"],
    ["/products", "/en/products"],
    ["/contact", "/en/contact"],
    ["/story", "/en/story"],
    ["/privacy", "/en/privacy"],
  ]) {
    for (const canonical of [vi, en])
      assert.deepEqual(pageAlternates(canonical), { canonical, languages: { vi, en } });
  }
  assert.deepEqual(createRootMetadata(site).alternates.languages, { vi: "/", en: "/en" });
  assert.deepEqual(createPageMetadata("products", site).alternates.languages, {
    vi: "/products",
    en: "/en/products",
  });
});

test("policy and private order metadata use their own locale and indexing rules", () => {
  for (const locale of ["vi", "en"]) {
    const privacy = createPrivacyMetadata(locale);
    const order = createOrderMetadata(locale);
    assert.equal(privacy.title, siteCopy[locale].privacy.title);
    assert.equal(privacy.description, siteCopy[locale].privacy.description);
    assert.deepEqual(
      privacy.alternates,
      pageAlternates(locale === "vi" ? "/privacy" : "/en/privacy"),
    );
    assert.equal(order.title, siteCopy[locale].order.title);
    assert.equal(order.description, siteCopy[locale].order.description);
    assert.deepEqual(order.robots, { index: false, follow: false, noarchive: true });
    assert.equal(order.referrer, "no-referrer");
    assert.deepEqual(order.alternates, { canonical: null });
  }
});

test("each route owns its canonical and social title instead of inheriting Home", () => {
  const site = getStorefrontSite(publicEnvironment);
  for (const page of ["home", "products", "contact", "ourStory"]) {
    const metadata = createPageMetadata(page, site);
    assert.equal(metadata.alternates.canonical, site.pages[page].path);
    assert.equal(metadata.openGraph.url, site.pages[page].path);
    assert.equal(metadata.openGraph.description, site.pages[page].description);
    assert.equal(metadata.twitter.title, metadata.openGraph.title);
    assert.equal(metadata.openGraph.title.match(/CANE/g).length, 1);
  }
  assert.equal(createRootMetadata(site).title.template, "%s | CANE");
  assert.equal(createPageMetadata("contact", site).title, "Contact Us");
});

test("404 stays noindex in public production and has no canonical", () => {
  const metadata = createNotFoundMetadata(getStorefrontSite(publicEnvironment));
  assert.equal(metadata.robots.index, false);
  assert.equal(metadata.title.absolute, "404 | CANE");
  assert.equal(metadata.alternates, undefined);
});

test("structured data connects the site and brand without inventing social profiles", () => {
  const graph = createSiteStructuredData(getStorefrontSite(publicEnvironment))["@graph"];
  assert.deepEqual(
    graph.map((node) => node["@type"]),
    ["WebSite", "Organization"],
  );
  assert.equal(graph[0].publisher["@id"], graph[1]["@id"]);
  assert.equal(graph[0].url, "https://example.com/");
  assert.equal(graph[1].logo, "https://example.com/seo/cane-icon-512.png");
  assert.equal("sameAs" in graph[1], false);
  assert.equal("address" in graph[1], false);
});

test("JSON-LD cannot close its script element through data", () => {
  const data = { name: "</script><script>alert(1)</script>" };
  const serialized = serializeStructuredData(data);
  assert.equal(serialized.includes("<"), false);
  assert.deepEqual(JSON.parse(serialized), data);
});
