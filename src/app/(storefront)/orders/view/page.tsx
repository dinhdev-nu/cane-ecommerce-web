import type { Metadata } from "next";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { HomeContent } from "../../_components/home-content";
import { OrderLinkBackground } from "./_components/order-link-background";

export const metadata: Metadata = {
  title: "Your order | CANE",
  description: "View your order with your private link.",
  robots: { index: false, follow: false, noarchive: true },
  referrer: "no-referrer",
  alternates: { canonical: null },
};
export default function OrderPage() {
  return (
    <OrderLinkBackground>
      <StorefrontMotion>
        <HomeContent />
      </StorefrontMotion>
    </OrderLinkBackground>
  );
}
