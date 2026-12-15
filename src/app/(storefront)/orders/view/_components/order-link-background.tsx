"use client";
import { useLocale } from "@/components/storefront/locale";
import { localizedPath } from "@/lib/storefront-locale";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { afterPageEntrance } from "@/components/storefront/motion/scene/page-entrance";
import { useOrderAccess } from "@/features/storefront/orders/order-access-provider";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";

/** Closing the link changes its URL to Home without replacing this public content. */
export function OrderLinkBackground({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locale = useLocale();
  const orderPath = localizedPath("/orders/view", locale);
  const main = useRef<HTMLElement>(null);
  const { openFragment } = useOrderAccess();
  const { openPanel } = useStorefrontUI();
  useEffect(() => {
    if (pathname !== orderPath || !main.current) return;
    const read = () => {
      openFragment(window.location.hash);
      openPanel("order");
    };
    // The intro releases Home's entrances; open only after those have settled.
    const stopWaiting = afterPageEntrance(main.current, () => {
      read();
      window.addEventListener("hashchange", read);
    });
    return () => {
      stopWaiting();
      window.removeEventListener("hashchange", read);
    };
  }, [pathname, orderPath, openFragment, openPanel]);
  return (
    <main
      ref={main}
      id="main"
      data-page-path={pathname === orderPath ? orderPath : localizedPath("/", locale)}
      tabIndex={-1}
      className="storefront-main"
    >
      {children}
    </main>
  );
}
