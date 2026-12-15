import { OrderPage } from "@/app/(storefront)/orders/view/_components/page-content";
import { createOrderMetadata } from "@/config/storefront/metadata";

export const metadata = createOrderMetadata("en");

export default function Page() {
  return <OrderPage locale="en" />;
}
