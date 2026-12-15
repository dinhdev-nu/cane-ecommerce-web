import { PrivacyContent } from "@/app/(storefront)/privacy/_components/privacy-content";
import { createPrivacyMetadata } from "@/config/storefront/metadata";

export const metadata = createPrivacyMetadata("en");

export default function Page() {
  return <PrivacyContent locale="en" />;
}
