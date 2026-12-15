import { storefrontAssets } from "@/config/storefront/assets";
import type { Locale } from "@/lib/storefront-locale";
import type { Product } from "./types";

// FE owns presentation and display order; prices come from the public BE API.
// Existing names and sale units were approved by the owner on 14 November 2026.
export const products: readonly Product[] = [
  {
    id: "cane-juice-bottle",
    name: "Cane Juice · Bottle",
    description: "Cane juice in a 300 ml bottle, ready to drink.",
    unitLabel: "Bottle 300 ml",
    image: storefrontAssets.products["cane-juice-bottle"].cutout,
    format: "BOTTLE",
    use: "DRINK",
  },
  {
    id: "cane-juice-cup",
    name: "Cane Juice · Cup",
    description: "Cane juice served with ice in a 500 ml cup, with a lid and straw.",
    unitLabel: "Cup 500 ml (with ice)",
    image: storefrontAssets.products["cane-juice-cup"].cutout,
    format: "CUP",
    use: "DRINK",
  },
  {
    id: "cane-tea",
    name: "Cane Tea",
    description: "Dried cane pieces for brewing, in a 100 g pouch.",
    unitLabel: "Pouch 100 g",
    image: storefrontAssets.products["cane-tea"].cutout,
    format: "TEA",
    use: "BREW",
  },
  {
    id: "cane-candy",
    name: "Cane Candy",
    description: "Individually wrapped cane candies in a 150 g pouch.",
    unitLabel: "Pouch 150 g",
    image: storefrontAssets.products["cane-candy"].cutout,
    format: "CANDY",
    use: "TREAT",
  },
  {
    id: "cane-syrup",
    name: "Cane Syrup",
    description: "Cane syrup in a 330 ml bottle, for drinks and toppings.",
    unitLabel: "Bottle 330 ml",
    image: storefrontAssets.products["cane-syrup"].cutout,
    format: "SYRUP",
    use: "TOPPING",
  },
  {
    id: "cane-molasses",
    name: "Cane Molasses",
    description: "Cane molasses in a 450 g jar, for baking and cooking.",
    unitLabel: "Jar 450 g",
    image: storefrontAssets.products["cane-molasses"].cutout,
    format: "MOLASSES",
    use: "BAKING",
  },
  {
    id: "raw-cane-sugar",
    name: "Raw Cane Sugar",
    description: "Raw cane sugar granules in a 500 g pouch.",
    unitLabel: "Pouch 500 g",
    image: storefrontAssets.products["raw-cane-sugar"].cutout,
    format: "SUGAR",
    use: "COOKING",
  },
  {
    id: "whole-cane-sugar",
    name: "Whole Cane Sugar",
    description: "Whole cane sugar pieces in a 500 g pouch.",
    unitLabel: "Pouch 500 g",
    image: storefrontAssets.products["whole-cane-sugar"].cutout,
    format: "SUGAR",
    use: "COOKING",
  },
  {
    id: "cane-vinegar",
    name: "Cane Vinegar",
    description: "Cane vinegar in a 330 ml bottle, for cooking.",
    unitLabel: "Bottle 330 ml",
    image: storefrontAssets.products["cane-vinegar"].cutout,
    format: "VINEGAR",
    use: "COOKING",
  },
];

const vietnameseCopy: Record<Product["id"], Omit<Product, "id" | "image">> = {
  "cane-juice-bottle": {
    name: "Nước mía · Chai",
    description: "Nước mía đóng chai 300 ml, dùng ngay.",
    unitLabel: "Chai 300 ml",
    format: "CHAI",
    use: "UỐNG",
  },
  "cane-juice-cup": {
    name: "Nước mía · Ly",
    description: "Nước mía dùng với đá trong ly 500 ml, kèm nắp và ống hút.",
    unitLabel: "Ly 500 ml (có đá)",
    format: "LY",
    use: "UỐNG",
  },
  "cane-tea": {
    name: "Trà mía",
    description: "Mía sấy khô dạng miếng để pha trà, đóng túi 100 g.",
    unitLabel: "Túi 100 g",
    format: "TRÀ",
    use: "PHA TRÀ",
  },
  "cane-candy": {
    name: "Kẹo mía",
    description: "Kẹo mía gói riêng từng viên, đóng túi 150 g.",
    unitLabel: "Túi 150 g",
    format: "KẸO",
    use: "ĂN VẶT",
  },
  "cane-syrup": {
    name: "Siro mía",
    description: "Siro mía đóng chai 330 ml, dùng để pha đồ uống hoặc rưới lên món ăn.",
    unitLabel: "Chai 330 ml",
    format: "SIRO",
    use: "RƯỚI PHỦ",
  },
  "cane-molasses": {
    name: "Mật mía",
    description: "Mật mía đóng hũ 450 g, dùng để làm bánh và nấu ăn.",
    unitLabel: "Hũ 450 g",
    format: "MẬT",
    use: "LÀM BÁNH",
  },
  "raw-cane-sugar": {
    name: "Đường mía thô",
    description: "Đường mía thô dạng hạt, đóng túi 500 g.",
    unitLabel: "Túi 500 g",
    format: "ĐƯỜNG",
    use: "NẤU ĂN",
  },
  "whole-cane-sugar": {
    name: "Đường mía nguyên chất",
    description: "Đường mía nguyên chất dạng miếng, đóng túi 500 g.",
    unitLabel: "Túi 500 g",
    format: "ĐƯỜNG",
    use: "NẤU ĂN",
  },
  "cane-vinegar": {
    name: "Giấm mía",
    description: "Giấm mía đóng chai 330 ml, dùng để nấu ăn.",
    unitLabel: "Chai 330 ml",
    format: "GIẤM",
    use: "NẤU ĂN",
  },
};

const vietnameseProducts = products.map((product) => ({
  ...product,
  ...vietnameseCopy[product.id],
}));

export function localizedProducts(locale: Locale): readonly Product[] {
  return locale === "vi" ? vietnameseProducts : products;
}
