"use client";
import { useEffect } from "react";
import { useCart, useCartActions } from "../cart-provider";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import styles from "./cart.module.css";
export function CartFeedback() {
  const { feedback, productsById } = useCart();
  const { dismissFeedback } = useCartActions();
  const { openPanel } = useStorefrontUI();
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(
      () => dismissFeedback(feedback.sequence),
      3000,
    );
    return () => window.clearTimeout(timer);
  }, [feedback, dismissFeedback]);
  return (
    <div role="status" aria-live="polite" className={styles.feedback}>
      {feedback ? (
        <>
          <span>
            {productsById.get(feedback.productId)?.name} added to cart
          </span>
          <button
            type="button"
            onClick={() => {
              openPanel("cart");
              dismissFeedback(feedback.sequence);
            }}
          >
            VIEW CART
          </button>
        </>
      ) : null}
    </div>
  );
}
