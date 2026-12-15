import { LandingPage } from "@/app/(storefront)/_components/page-content";
import { createPageMetadata } from "@/config/storefront/metadata";
import { localizedSite } from "@/config/storefront/localized-site";
export const metadata = createPageMetadata("home", localizedSite("en"));
export default function Page() {
  return <LandingPage locale="en" />;
}
