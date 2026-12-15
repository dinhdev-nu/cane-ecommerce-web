/** Public routes which share the storefront motion/readiness contract. */
export const storefrontRoutes = {
  home: "/",
  products: "/products",
  ourStory: "/story",
  contact: "/contact",
  privacy: "/privacy",
} as const;

export const storefrontMenuLinks: readonly {
  id: "home" | "about" | "ourStory" | "takeAway" | "contact";
  href: string;
  section?: string;
  top?: boolean;
}[] = [
  { id: "home", href: storefrontRoutes.home, top: true },
  { id: "about", href: "/#classics", section: "classics" },
  { id: "ourStory", href: storefrontRoutes.ourStory },
  { id: "takeAway", href: "/#takeAway", section: "takeAway" },
  { id: "contact", href: storefrontRoutes.contact },
];
