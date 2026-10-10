import { storefrontAssets } from "@/config/storefront/assets";
import type { Product } from "./types";

// Display order and prices come from CANE / Product Card (493:4421) and its
// instances in Products (470:962). This preview catalog is not a BE price list.
export const products: readonly Product[] = [
  {
    id: "cane-juice-bottle",
    name: "Cane Juice · Bottle",
    priceCents: 1600,
    image: storefrontAssets.products["cane-juice-bottle"].cutout,
    format: "BOTTLE",
    use: "DRINK",
  },
  {
    id: "cane-juice-cup",
    name: "Cane Juice · Cup",
    priceCents: null,
    image: storefrontAssets.products["cane-juice-cup"].cutout,
    format: "CUP",
    use: "DRINK",
  },
  {
    id: "cane-tea",
    name: "Cane Tea",
    priceCents: 2100,
    image: storefrontAssets.products["cane-tea"].cutout,
    format: "TEA",
    use: "BREW",
  },
  {
    id: "cane-candy",
    name: "Cane Candy",
    priceCents: 1500,
    image: storefrontAssets.products["cane-candy"].cutout,
    format: "CANDY",
    use: "TREAT",
  },
  {
    id: "cane-syrup",
    name: "Cane Syrup",
    priceCents: 1900,
    image: storefrontAssets.products["cane-syrup"].cutout,
    format: "SYRUP",
    use: "TOPPING",
  },
  {
    id: "cane-molasses",
    name: "Cane Molasses",
    priceCents: 2000,
    image: storefrontAssets.products["cane-molasses"].cutout,
    format: "MOLASSES",
    use: "BAKING",
  },
  {
    id: "raw-cane-sugar",
    name: "Raw Cane Sugar",
    priceCents: null,
    image: storefrontAssets.products["raw-cane-sugar"].cutout,
    format: "SUGAR",
    use: "COOKING",
  },
  {
    id: "whole-cane-sugar",
    name: "Whole Cane Sugar",
    priceCents: null,
    image: storefrontAssets.products["whole-cane-sugar"].cutout,
    format: "SUGAR",
    use: "COOKING",
  },
  {
    id: "cane-vinegar",
    name: "Cane Vinegar",
    priceCents: 1800,
    image: storefrontAssets.products["cane-vinegar"].cutout,
    format: "VINEGAR",
    use: "COOKING",
  },
];
