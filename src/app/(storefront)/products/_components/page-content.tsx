import { ProductsHero } from "./products-hero";
import { ProductsSection } from "./products-section";
import { TasteTheGoodnessSection } from "@/components/storefront/sections/taste-the-goodness-section";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { localizedPath, type Locale } from "@/lib/storefront-locale";
export function ProductsPage({ locale }: { locale: Locale }) {
  return (
    <main
      id="main"
      data-page-path={localizedPath("/products", locale)}
      tabIndex={-1}
      className="storefront-main"
    >
      <StorefrontMotion>
        <ProductsHero locale={locale} />
        <ProductsSection locale={locale} />
        <TasteTheGoodnessSection locale={locale} precedingSection="catalog" />
      </StorefrontMotion>
    </main>
  );
}
