import { OrderPage } from "@/app/(storefront)/orders/view/_components/page-content";
import { createOrderMetadata } from "@/config/storefront/metadata";

export const metadata = createOrderMetadata("vi");

export default function Page() {
  return <OrderPage locale="vi" />;
}
