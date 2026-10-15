import localFont from "next/font/local";

// Families and weights verified from every text layer below the approved CANE roots.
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
  src: [
    {
      path: "../../../public/fonts/storefront/barlow-condensed/BarlowCondensed-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../../public/fonts/storefront/barlow-condensed/BarlowCondensed-ExtraBold.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-barlow-condensed",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const caveatBrush = localFont({
  src: "../../../public/fonts/storefront/caveat-brush/CaveatBrush-Regular.woff2",
  variable: "--font-caveat-brush",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const lilitaOne = localFont({
  src: "../../../public/fonts/storefront/lilita-one/LilitaOne-Regular.woff2",
  variable: "--font-lilita-one",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const chewy = localFont({
  src: "../../../public/fonts/storefront/chewy/Chewy-Regular.woff2",
  variable: "--font-chewy",
  weight: "400",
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
  caveatBrush.variable,
  lilitaOne.variable,
  chewy.variable,
].join(" ");
