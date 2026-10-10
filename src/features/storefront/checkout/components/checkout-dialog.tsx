"use client";

import Image from "next/image";
import Link from "next/link";
import { StorefrontDialog } from "@/components/storefront/ui/storefront-dialog";
import { storefrontAssets } from "@/config/storefront/assets";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";
import styles from "./checkout-dialog.module.css";

/** Approved Figma concept dialog; no order or payment is submitted. */
export function CheckoutDialog() {
  const { activePanel, closePanel } = useStorefrontUI();
  return (
    <StorefrontDialog
      id="storefront-checkout"
      labelId="checkout-title"
      open={activePanel === "checkout"}
      onClose={closePanel}
      className={styles.panel}
    >
      <p className={styles.kicker}>CANE CONCEPT</p>
      <h2 id="checkout-title">CHECKOUT</h2>
      <button
        type="button"
        className={styles.close}
        aria-label="Close checkout"
        onClick={closePanel}
      >
        <Image
          src={storefrontAssets.icons.close.src}
          alt=""
          width={30}
          height={30}
        />
      </button>
      <p className={styles.description}>
        THIS IS A CANE DESIGN DEMO. ORDERS AND PAYMENTS ARE NOT PROCESSED HERE.
        EXPLORE OUR PRODUCTS AND DISCOVER MORE GOODNESS.
      </p>
      <div className={styles.brand}>
        <span>MORE GOOD TOGETHER FROM</span>
        <Link href="/products" onClick={closePanel}>
          CANE
        </Link>
      </div>
      <button type="button" className={styles.acknowledge} onClick={closePanel}>
        ACKNOWLEDGE &amp; CLOSE
      </button>
    </StorefrontDialog>
  );
}
