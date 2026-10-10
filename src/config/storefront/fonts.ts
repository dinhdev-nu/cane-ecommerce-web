import localFont from "next/font/local";

// Families and weights verified from every text layer below the approved CANE roots.
const mouseMemoirs = localFont({
  src: "../../../public/fonts/storefront/mouse-memoirs/MouseMemoirs-Regular.ttf",
  variable: "--font-mouse-memoirs",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
});

const modak = localFont({
  src: "../../../public/fonts/storefront/modak/Modak-Regular.ttf",
  variable: "--font-modak",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const barlowCondensed = localFont({
  src: [
    {
      path: "../../../public/fonts/storefront/barlow-condensed/BarlowCondensed-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../../public/fonts/storefront/barlow-condensed/BarlowCondensed-ExtraBold.ttf",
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
  src: "../../../public/fonts/storefront/caveat-brush/CaveatBrush-Regular.ttf",
  variable: "--font-caveat-brush",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const lilitaOne = localFont({
  src: "../../../public/fonts/storefront/lilita-one/LilitaOne-Regular.ttf",
  variable: "--font-lilita-one",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const chewy = localFont({
  src: "../../../public/fonts/storefront/chewy/Chewy-Regular.ttf",
  variable: "--font-chewy",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

// Import only from the storefront root layout; these fonts do not belong to admin.
export const storefrontFontVariables = [
  mouseMemoirs.variable,
  modak.variable,
  barlowCondensed.variable,
  caveatBrush.variable,
  lilitaOne.variable,
  chewy.variable,
].join(" ");
