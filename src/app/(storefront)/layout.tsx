import { StorefrontDocument } from "@/app/(storefront)/_components/storefront-document";
import { createRootMetadata } from "@/config/storefront/metadata";
import { localizedSite } from "@/config/storefront/localized-site";
export const metadata = createRootMetadata(localizedSite("vi"));
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <StorefrontDocument locale="vi">{children}</StorefrontDocument>;
}
