"use client";
import Image from "next/image";
import { useRef } from "react";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { storefrontAssets } from "@/config/storefront/assets";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { useCheckout } from "../hooks/use-checkout";
import { CheckoutDetails } from "./checkout-details";
import { CheckoutRetryNotice } from "./checkout-retry-notice";
import { CheckoutReview } from "./checkout-review";
import { CheckoutVerificationNotice } from "./checkout-verification-notice";
import { OrderResult } from "./order-result";
import styles from "./checkout-dialog.module.css";

export function CheckoutDialog({ onViewOrder }: { onViewOrder: (href: string) => boolean }) {
  const { activePanel, closePanel, openPanel, panelExited } = useStorefrontUI();
  const checkout = useCheckout(activePanel === "checkout");
  const closeRef = useRef<HTMLButtonElement>(null);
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
      className={`${styles.panel} storefront-copyable`}
      showScrollHint
    >
      <p className={styles.kicker}>
        CANE
        {checkout.result || checkout.verificationRequired
          ? ""
          : ` · ${checkout.step === "details" ? "1" : "2"} / 2`}
      </p>
      <h2 id="checkout-title">{checkout.result ? "THANK YOU!" : "CHECKOUT"}</h2>
      <button
        ref={closeRef}
        type="button"
        className={styles.close}
        aria-label="Close checkout"
        disabled={checkout.sending}
        onClick={close}
      >
        <Image src={storefrontAssets.icons.close.src} alt="" width={30} height={30} />
      </button>
      <div
        className={`${styles.body} ${styles.stack}`}
        onClickCapture={(event) => {
          // A repeated click can land on a different action after the panel resizes.
          if (
            event.detail > 1 &&
            event.target instanceof Element &&
            event.target.closest("button, a[href]")
          ) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        {checkout.result ? (
          <OrderResult
            result={checkout.result}
            support={shop.data?.support}
            restart={checkout.restart}
            onViewOrder={onViewOrder}
          />
        ) : checkout.verificationRequired ? (
          <CheckoutVerificationNotice
            support={shop.data?.support}
            onOpenContact={close}
            onContinue={() => {
              closeRef.current?.focus({ preventScroll: true });
              checkout.acknowledgeVerification();
            }}
          />
        ) : (
          <>
            {shop.isError ? (
              <CheckoutRetryNotice
                message="Store information is unavailable. Your details and cart are kept."
                retryLabel="Retry store information"
                onRetry={() => void shop.refetch()}
              />
            ) : shop.isPending ? (
              <p role="status">Loading store information…</p>
            ) : null}
            {shop.data && !shop.isError && !shop.data.acceptingOrders ? (
              <div role="status" className={styles.pausedNotice}>
                <strong>CANE is not accepting new orders right now.</strong>
                <p>Your cart is kept.</p>
              </div>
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
