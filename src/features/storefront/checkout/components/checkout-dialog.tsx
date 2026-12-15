"use client";
import { useLocale } from "@/components/storefront/locale";
import { commerceCopy } from "../../commerce-copy";
import { checkoutCopy } from "../checkout-copy";
import Image from "next/image";
import { useRef } from "react";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { storefrontAssets } from "@/config/storefront/assets";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { useCheckout } from "../hooks/use-checkout";
import { checkoutMessage } from "../messages";
import { CheckoutDetails } from "./checkout-details";
import { CheckoutRetryNotice } from "./checkout-retry-notice";
import { CheckoutReview } from "./checkout-review";
import { CheckoutVerificationNotice } from "./checkout-verification-notice";
import { OrderResult } from "./order-result";
import styles from "./checkout-dialog.module.css";

export function CheckoutDialog({ onViewOrder }: { onViewOrder: (href: string) => boolean }) {
  const locale = useLocale();
  const copy = checkoutCopy[locale];
  const common = commerceCopy[locale];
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
      <h2 id="checkout-title">{checkout.result ? copy.dialog.thankYou : common.checkout}</h2>
      <button
        ref={closeRef}
        type="button"
        className={styles.close}
        aria-label={copy.dialog.close}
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
                message={copy.dialog.shopUnavailable}
                retryLabel={copy.dialog.retryShop}
                onRetry={() => void shop.refetch()}
              />
            ) : shop.isPending ? (
              <p role="status">{copy.dialog.loadingShop}</p>
            ) : null}
            {shop.data && !shop.isError && !shop.data.acceptingOrders ? (
              <div role="status" className={styles.pausedNotice}>
                <strong>{checkoutMessage(locale, "SHOP_NOT_ACCEPTING")}</strong>
                <p>{copy.dialog.cartKept}</p>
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
