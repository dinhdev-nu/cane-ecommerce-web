import { ProductsPage } from "@/app/(storefront)/products/_components/page-content";
import { createPageMetadata } from "@/config/storefront/metadata";
import { localizedSite } from "@/config/storefront/localized-site";
export const metadata = createPageMetadata("products", localizedSite("en"));
export default function Page() {
  return <ProductsPage locale="en" />;
}
