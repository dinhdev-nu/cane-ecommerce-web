/** Public routes which share the storefront motion/readiness contract. */
export const storefrontRoutes = {
  home: "/",
  products: "/products",
  ourStory: "/story",
  contact: "/contact",
  privacy: "/privacy",
} as const;

export const storefrontMenuLinks: readonly {
  title: string;
  href: string;
  section?: string;
  top?: boolean;
}[] = [
  { title: "HOME", href: storefrontRoutes.home, top: true },
  { title: "ABOUT", href: "/#classics", section: "classics" },
  { title: "OUR STORY", href: storefrontRoutes.ourStory },
  { title: "TAKE AWAY", href: "/#takeAway", section: "takeAway" },
  { title: "CONTACT", href: storefrontRoutes.contact },
];
