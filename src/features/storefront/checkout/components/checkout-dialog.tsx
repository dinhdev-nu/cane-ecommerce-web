"use client";
import Image from "next/image";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { storefrontAssets } from "@/config/storefront/assets";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { useCheckout } from "../hooks/use-checkout";
import { CheckoutDetails } from "./checkout-details";
import { CheckoutReview } from "./checkout-review";
import { OrderResult } from "./order-result";
import styles from "./checkout-dialog.module.css";

export function CheckoutDialog({ onViewOrder }: { onViewOrder: (href: string) => boolean }) {
  const { activePanel, closePanel, openPanel, panelExited } = useStorefrontUI();
  const checkout = useCheckout(activePanel === "checkout");
  const close = () => {
    if (!checkout.sending) closePanel();
  };
  const { shop } = checkout;
  return (
    <StorefrontDialog
      id="storefront-checkout"
      labelId="checkout-title"
      open={activePanel === "checkout"}
      onClose={close}
      motion="checkout"
      onExited={() => panelExited("checkout")}
      className={styles.panel}
      showScrollHint
    >
      <p className={styles.kicker}>
        CANE{checkout.result ? "" : ` · ${checkout.step === "details" ? "1" : "2"} / 2`}
      </p>
      <h2 id="checkout-title">{checkout.result ? "THANK YOU!" : "CHECKOUT"}</h2>
      <button
        type="button"
        className={styles.close}
        aria-label="Close checkout"
        disabled={checkout.sending}
        onClick={close}
      >
        <Image src={storefrontAssets.icons.close.src} alt="" width={30} height={30} />
      </button>
      <div className={styles.body}>
        {checkout.result ? (
          <OrderResult
            result={checkout.result}
            support={shop.data?.support}
            restart={checkout.restart}
            onViewOrder={onViewOrder}
          />
        ) : (
          <>
            {shop.isError ? (
              <div role="alert">
                <p>Store information is unavailable. Your details and cart are kept.</p>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => void shop.refetch()}
                >
                  Retry store information
                </button>
              </div>
            ) : shop.isPending ? (
              <p role="status">Loading store information…</p>
            ) : null}
            {shop.data && !shop.isError && !shop.data.acceptingOrders ? (
              <p role="status" className={styles.notice}>
                CANE is not accepting new orders right now. Your cart is kept.
              </p>
            ) : null}
            {checkout.step === "details" ? (
              <CheckoutDetails checkout={checkout} />
            ) : (
              <CheckoutReview checkout={checkout} editCart={() => openPanel("cart")} />
            )}
          </>
        )}
      </div>
    </StorefrontDialog>
  );
}
