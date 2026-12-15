import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { HomeContent } from "../../../_components/home-content";
import { OrderLinkBackground } from "./order-link-background";

import type { Locale } from "@/lib/storefront-locale";
export function OrderPage({ locale }: { locale: Locale }) {
  return (
    <OrderLinkBackground>
      <StorefrontMotion>
        <HomeContent locale={locale} />
      </StorefrontMotion>
    </OrderLinkBackground>
  );
}
