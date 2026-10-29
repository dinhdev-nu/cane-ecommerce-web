import localFont from "next/font/local";

// CRAV typography roles: Mouse Memoirs for headings/body, Modak for badges/brand.
const mouseMemoirs = localFont({
  src: "../../../public/fonts/storefront/mouse-memoirs/MouseMemoirs-Regular.woff2",
  variable: "--font-mouse-memoirs",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
});

const modak = localFont({
  src: "../../../public/fonts/storefront/modak/Modak-Regular.woff2",
  variable: "--font-modak",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const barlowCondensed = localFont({
  // Vietnamese carousel names use this family; it also fills display-font glyph gaps.
  src: "../../../public/fonts/storefront/barlow-condensed/BarlowCondensed-Bold.woff2",
  weight: "700",
  variable: "--font-barlow-condensed",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

// Storefront documents only, including the standalone 404; never import in admin.
export const storefrontNotFoundFontVariables = [
  mouseMemoirs.variable,
  modak.variable,
].join(" ");

export const storefrontFontVariables = [
  mouseMemoirs.variable,
  modak.variable,
  barlowCondensed.variable,
].join(" ");
