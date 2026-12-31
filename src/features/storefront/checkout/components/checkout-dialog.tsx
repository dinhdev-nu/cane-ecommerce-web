"use client";
import { useLocale } from "@/components/storefront/locale";
import { commerceCopy } from "../../commerce-copy";
import { isAwaitingTransfer } from "../../commerce/bank-transfer";
import { checkoutCopy } from "../checkout-copy";
import { PanelHeader, PanelNote, Notice } from "../../commerce/panel";
import panel from "../../commerce/panel.module.css";
import { useLayoutEffect, useRef } from "react";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import { useCheckout } from "../hooks/use-checkout";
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
  const { activePanel, exitingPanels, closePanel, openPanel, panelExited } = useStorefrontUI();
  const open = activePanel === "checkout";
  const checkout = useCheckout(open, exitingPanels.includes("checkout"));
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => {
    if (!checkout.sending) closePanel();
  };
  const { shop, result, verificationRequired, pending, sending, step } = checkout;
  const bank = result && isAwaitingTransfer(result.order);
  const details = step !== "review";
  function currentView() {
    if (result) return "result";
    if (verificationRequired) return "verify";
    if (details) return "details";
    return pending && !sending ? "retry" : "review";
  }
  const view = currentView();
  useLayoutEffect(() => {
    const viewport = closeRef.current?.closest("[data-panel-scroll]");
    if (viewport) viewport.scrollTop = 0;
  }, [view]);
  const kicker = result
    ? "CANE   ·   " + (result.order.status === "confirmed" ? copy.confirmed : copy.accepted)
    : verificationRequired
      ? "CANE   ·   " + common.checkout
      : common.checkout + "   ·   " + copy.step + " " + (details ? 1 : 2) + " / 2";
  const title = {
    result: bank ? copy.transfer : copy.dialog.thankYou,
    verify: copy.verifyTitle,
    details: copy.receive,
    retry: copy.retryTitle,
    review: copy.check,
  }[view];
  return (
    <StorefrontDialog
      id="storefront-checkout"
      labelId="checkout-title"
      open={open}
      onClose={close}
      motion="checkout"
      onExited={() => panelExited("checkout")}
      className={`${panel.panel} storefront-copyable`}
      showScrollHint
    >
      <PanelHeader
        id="checkout-title"
        kicker={kicker}
        buttonRef={closeRef}
        closeLabel={copy.dialog.close}
        disabled={sending}
        onClose={close}
      >
        {title}
      </PanelHeader>
      <div
        className={styles.body}
        data-panel-step={view}
        data-panel-flow=""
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
        {result ? (
          <OrderResult
            result={result}
            support={shop.data?.support}
            restart={checkout.restart}
            onViewOrder={onViewOrder}
          />
        ) : verificationRequired ? (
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
              <PanelNote role="status" icon="clock">
                {copy.dialog.loadingShop}
              </PanelNote>
            ) : null}
            {!details && !pending && shop.data && !shop.isError && !shop.data.acceptingOrders && (
              <Notice inline>{copy.paused}</Notice>
            )}
            {details ? (
              <CheckoutDetails
                checkout={checkout}
                editCart={() => openPanel("cart")}
                close={close}
              />
            ) : (
              <CheckoutReview checkout={checkout} editCart={() => openPanel("cart")} />
            )}
          </>
        )}
      </div>
    </StorefrontDialog>
  );
}
