"use client";
import { useLocale } from "@/components/storefront/locale";
import { useEffect } from "react";
import { cartCopy } from "../cart-copy";
import { useCartStore, useCartCatalog, useCartActions } from "../cart-provider";
import styles from "./cart-feedback.module.css";
export function CartFeedback() {
  const copy = cartCopy[useLocale()];
  const feedback = useCartStore((state) => state.feedback);
  const productsById = useCartCatalog();
  const { dismissFeedback } = useCartActions();
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(
      () => dismissFeedback(feedback.sequence),
      1700, // Entry 500ms, hold 700ms, exit 500ms.
    );
    return () => window.clearTimeout(timer);
  }, [feedback, dismissFeedback]);
  return (
    <div role="status" aria-live="polite" className={styles.feedback}>
      {feedback ? (
        <>
          <span key={`announcement-${feedback.sequence}`} className="sr-only">
            {productsById.get(feedback.productId)?.name} {copy.addedAnnouncement}
          </span>
          <span key={feedback.sequence} aria-hidden className={styles.toast}>
            {copy.addedToast}
          </span>
        </>
      ) : null}
    </div>
  );
}
