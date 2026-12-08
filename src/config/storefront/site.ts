const brandDescription =
  "Discover CANE's fresh cane juice, tea, syrup and naturally sweet treats. Explore the collection and find your next sweet sip or bite.";

export const storefrontBrand = {
  name: "CANE",
  language: "en",
  // TODO: Choose a regional Open Graph locale when the target market is known.
  locale: undefined as string | undefined,
  description: brandDescription,
  colors: { cream: "#f6ebd6", green: "#1b5b35" },
  images: {
    share: {
      url: "/seo/cane-share.png",
      width: 1200,
      height: 630,
      alt: "CANE sugarcane juice mascot giving a thumbs-up",
    },
    logo: "/seo/cane-icon-512.png",
  },
  // TODO: Add verified CANE profiles. Platform homepages are not brand profiles.
  socialProfiles: {
    instagram: null as string | null,
    facebook: null as string | null,
    youtube: null as string | null,
  },
  pages: {
    home: {
      path: "/",
      title: "CANE | Fresh Cane Juice & Sweet Treats",
      description: brandDescription,
    },
    products: {
      path: "/products",
      title: "Cane Juice, Tea & Sweet Treats",
      description:
        "Explore CANE's collection of cane juice, tea, syrup and sweet treats. Find your next fresh sip or naturally sweet bite.",
    },
    contact: {
      path: "/contact",
      title: "Contact Us",
      description:
        "Got a sweet idea? Get in touch with CANE for questions, feedback and collaborations. Let's make something good together.",
    },
    ourStory: {
      path: "/story",
      title: "Our Story",
      description:
        "Discover how CANE finds more ways to enjoy sugarcane, from a familiar stalk to the flavours and people behind every pack.",
    },
  },
  notFound: {
    title: "404 | CANE",
    description: "Looks like you took a wrong turn. Head back for some real CANE goodness.",
  },
} as const;

type SiteEnvironment = {
  NEXT_PUBLIC_SITE_URL?: string;
  CANE_PUBLIC_SUPPORT_EMAIL?: string;
  SITE_ENV?: string;
  NODE_ENV?: string;
  VERCEL_ENV?: string;
};

/** NEXT_PUBLIC_SITE_URL is an origin, never a request host or a guessed domain. */
export function getStorefrontSite(environment: SiteEnvironment = process.env) {
  const value = environment.NEXT_PUBLIC_SITE_URL?.trim();
  if (!value) {
    throw new Error("NEXT_PUBLIC_SITE_URL is required. Configure it in .env.local.");
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid absolute HTTP(S) origin.");
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must contain only an HTTP(S) origin.");
  }
  const deployment = environment.SITE_ENV ?? "local";
  if (!["local", "preview", "production"].includes(deployment)) {
    throw new Error("SITE_ENV must be local, preview or production.");
  }
  const production =
    deployment === "production" &&
    environment.NODE_ENV === "production" &&
    (!environment.VERCEL_ENV || environment.VERCEL_ENV === "production");
  const localHost =
    /^(localhost|0\.0\.0\.0|127\.[\d.]+|\[::1\])$/i.test(url.hostname) ||
    /\.(localhost|local)$/i.test(url.hostname) ||
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(url.hostname);
  if (production && (url.protocol !== "https:" || localHost)) {
    throw new Error("Production SEO requires NEXT_PUBLIC_SITE_URL to be a public HTTPS origin.");
  }
  const supportEmail = environment.CANE_PUBLIC_SUPPORT_EMAIL?.trim() || undefined;
  if (supportEmail && !/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(supportEmail)) {
    throw new Error("CANE_PUBLIC_SUPPORT_EMAIL must be a single public email address.");
  }
  return { ...storefrontBrand, url, deployment, indexable: production, supportEmail };
}

export type StorefrontSite = ReturnType<typeof getStorefrontSite>;
