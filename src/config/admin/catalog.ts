/** Presentation approved on 14/11/2026. Runtime prices/stock/sale state come from admin SQL API. */
export const adminCatalog = {
  "cane-juice-bottle": {
    name: "Cane Juice · Bottle",
    unitLabel: "Bottle 300 ml",
    image: "/images/products/cane-juice-bottle-cutout.png",
  },
  "cane-juice-cup": {
    name: "Cane Juice · Cup",
    unitLabel: "Cup 500 ml (with ice)",
    image: "/images/products/cane-juice-cup-cutout.png",
  },
  "cane-tea": {
    name: "Cane Tea",
    unitLabel: "Pouch 100 g",
    image: "/images/products/cane-tea-cutout.png",
  },
  "cane-candy": {
    name: "Cane Candy",
    unitLabel: "Pouch 150 g",
    image: "/images/products/cane-candy-cutout.png",
  },
  "cane-syrup": {
    name: "Cane Syrup",
    unitLabel: "Bottle 330 ml",
    image: "/images/products/cane-syrup-cutout.png",
  },
  "cane-molasses": {
    name: "Cane Molasses",
    unitLabel: "Jar 450 g",
    image: "/images/products/cane-molasses-cutout.png",
  },
  "raw-cane-sugar": {
    name: "Raw Cane Sugar",
    unitLabel: "Pouch 500 g",
    image: "/images/products/raw-cane-sugar-cutout.png",
  },
  "whole-cane-sugar": {
    name: "Whole Cane Sugar",
    unitLabel: "Pouch 500 g",
    image: "/images/products/whole-cane-sugar-cutout.png",
  },
  "cane-vinegar": {
    name: "Cane Vinegar",
    unitLabel: "Bottle 330 ml",
    image: "/images/products/cane-vinegar-cutout.png",
  },
} as const;
export function adminProduct(sku: string) {
  const product = adminCatalog[sku as keyof typeof adminCatalog];
  if (!product) throw new Error("Catalog mapping is unavailable");
  return product;
}
