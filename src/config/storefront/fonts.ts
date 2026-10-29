import localFont from "next/font/local";

// Vietnamese v0.101 derivatives of Mouse Memoirs and Modak. Keep the CSS role
// variables stable; the renamed font families retain the original glyph shapes.
const mouseMemoirs = localFont({
  src: "../../../public/fonts/storefront/mouse-memoirs/mouse-memoirs-vn-regular-cane.woff2",
  variable: "--font-mouse-memoirs",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
});

const modak = localFont({
  src: "../../../public/fonts/storefront/modak/modak-vn-regular-cane.woff2",
  variable: "--font-modak",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const barlowCondensed = localFont({
  // Keep the carousel's Barlow typography and a fallback for other glyph gaps.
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
