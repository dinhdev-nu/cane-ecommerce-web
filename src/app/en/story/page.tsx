import { OurStoryPage } from "@/app/(storefront)/story/_components/page-content";
import { createPageMetadata } from "@/config/storefront/metadata";
import { localizedSite } from "@/config/storefront/localized-site";
export const metadata = createPageMetadata("ourStory", localizedSite("en"));
export default function Page() {
  return <OurStoryPage locale="en" />;
}
