import type { Metadata } from "next";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { OrderViewPage } from "@/features/storefront/orders/components/order-view-page";

export const metadata: Metadata = {
  title: "Your order | CANE",
  description: "View your order with your private link.",
  robots: { index: false, follow: false, noarchive: true },
  referrer: "no-referrer",
  alternates: { canonical: null },
};
export default function OrderPage() {
  return (
    <main id="main" data-page-path="/orders/view" tabIndex={-1} className="storefront-main">
      <StorefrontMotion>
        <OrderViewPage />
      </StorefrontMotion>
    </main>
  );
}
