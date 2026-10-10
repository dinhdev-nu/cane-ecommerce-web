"use client";
import { useEffect } from "react";
import { useCartStore, useCartCatalog, useCartActions } from "../cart-provider";
import styles from "./cart.module.css";
export function CartFeedback() {
  const feedback = useCartStore((state) => state.feedback);
  const productsById = useCartCatalog();
  const { dismissFeedback } = useCartActions();
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(
      () => dismissFeedback(feedback.sequence),
      1560, // Figma: hold 700 ms, absorb 420 ms, then close after 440 ms.
    );
    return () => window.clearTimeout(timer);
  }, [feedback, dismissFeedback]);
  return (
    <div role="status" aria-live="polite" className={styles.feedback}>
      {feedback ? (
        <>
          <span key={`announcement-${feedback.sequence}`} className="sr-only">
            {productsById.get(feedback.productId)?.name} added to cart
          </span>
          <span key={feedback.sequence} aria-hidden className={styles.toast}>
            ADDED TO CART
          </span>
        </>
      ) : null}
    </div>
  );
}
