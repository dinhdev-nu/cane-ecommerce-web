import { ContactPage } from "@/app/(storefront)/contact/_components/page-content";
import { createPageMetadata } from "@/config/storefront/metadata";
import { localizedSite } from "@/config/storefront/localized-site";
export const metadata = createPageMetadata("contact", localizedSite("en"));
export default function Page() {
  return <ContactPage locale="en" />;
}
