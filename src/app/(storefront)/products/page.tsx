import type { Metadata } from "next";
import { ProductsHero } from "./_components/products-hero";
import { ProductsSection } from "./_components/products-section";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
export const metadata: Metadata = {
  title: "Products — CANE",
  description:
    "Our finest cane picks. Fresh juice, tea, syrup and naturally sweet treats.",
};
export default function ProductsPage() {
  return (
    <main id="main" data-page-path="/products" tabIndex={-1} className="storefront-main">
      <StorefrontMotion>
      <ProductsHero />
      <ProductsSection />
      <TasteTheGoodnessSection precedingSection="catalog" />
      </StorefrontMotion>
    </main>
  );
}
