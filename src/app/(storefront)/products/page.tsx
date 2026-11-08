import { createPageMetadata } from "@/config/storefront/metadata";
import { getStorefrontSite } from "@/config/storefront/site";
import { ProductsHero } from "./_components/products-hero";
import { ProductsSection } from "./_components/products-section";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
export const metadata = createPageMetadata("products", getStorefrontSite());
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
