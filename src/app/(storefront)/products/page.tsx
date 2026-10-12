import type { Metadata } from "next";
import { ProductsHero } from "./_components/products-hero";
import { ProductsSection } from "./_components/products-section";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
export const metadata: Metadata = {
  title: "Products — CANE",
  description:
    "Our finest cane picks. Fresh juice, tea, syrup and naturally sweet treats.",
};
export default function ProductsPage() {
  return (
    <main id="main" tabIndex={-1} className="storefront-main">
      <ProductsHero />
      <ProductsSection />
      <TasteTheGoodnessSection precedingSection="catalog" />
    </main>
  );
}
