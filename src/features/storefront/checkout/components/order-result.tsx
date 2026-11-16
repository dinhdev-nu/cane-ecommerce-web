"use client";
import { useState } from "react";
import { formatVnd } from "@/lib/money";
import { supportHref, type Shop } from "../../shop/schema";
import { orderViewHref } from "../schema";
import type { OrderResult as Result } from "../types";
import styles from "./checkout-dialog.module.css";

const labels: Record<string, string> = {
  awaiting_payment: "Awaiting payment",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready_for_pickup: "Ready for pickup",
  shipping: "Shipping",
  completed: "Completed",
  cancelled: "Cancelled",
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund pending",
  refunded: "Refunded",
};

export function OrderResult({
  result,
  support,
  restart,
  onViewOrder,
}: {
  result: Result;
  support: Shop["support"] | undefined;
  restart: () => void;
  onViewOrder: (href: string) => boolean;
}) {
  const [copyStatus, setCopyStatus] = useState("");
  const { order, bankInstructions: bank } = result;
  const href = orderViewHref(result.viewUrl, window.location.origin);
  const phone = supportHref(support?.phone, "phone"),
    zalo = supportHref(support?.zaloUrl, "zalo");
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus("Copied.");
    } catch {
      setCopyStatus("Copy is unavailable. Select and copy the text manually.");
    }
  }
  return (
    <div className={styles.stack}>
      <div className={styles.between}>
        <strong className={styles.badge}>{labels[order.status]}</strong>
        <span>{order.fulfillmentMethod === "pickup" ? "Pick up" : "Delivery"}</span>
      </div>
      <p>
        Payment: <strong>{labels[order.paymentStatus]}</strong>
      </p>
      <div className={styles.between}>
        <div>
          <small>ORDER / TRANSFER REFERENCE</small>
          <p className={styles.reference}>{order.orderNumber}</p>
        </div>
        <button
          className={styles.secondary}
          type="button"
          onClick={() => void copy(order.orderNumber)}
        >
          Copy order number
        </button>
      </div>
      <dl className={styles.totals}>
        <div>
          <dt>Subtotal</dt>
          <dd>{formatVnd(order.subtotalVnd)}</dd>
        </div>
        <div>
          <dt>{order.fulfillmentMethod === "pickup" ? "Pickup fee" : "Delivery fee"}</dt>
          <dd>{formatVnd(order.shippingFeeVnd)}</dd>
        </div>
        <div>
          <dt>TOTAL</dt>
          <dd>{formatVnd(order.totalVnd)}</dd>
        </div>
      </dl>
      {bank ? (
        <div className={`${styles.notice} ${styles.stack}`}>
          <div className={styles.columns}>
            <div>
              <small>BANK</small>
              <p>{bank.bankName}</p>
            </div>
            <div>
              <small>ACCOUNT NAME</small>
              <p>{bank.accountName}</p>
            </div>
          </div>
          <div className={styles.between}>
            <div>
              <small>ACCOUNT NUMBER</small>
              <p className={styles.reference}>{bank.accountNo}</p>
            </div>
            <button
              className={styles.secondary}
              type="button"
              onClick={() => void copy(bank.accountNo)}
            >
              Copy account number
            </button>
          </div>
          <div className={styles.between}>
            <div>
              <small>TRANSFER CONTENT</small>
              <p>{bank.transferContent}</p>
            </div>
            <button
              className={styles.secondary}
              type="button"
              onClick={() => void copy(bank.transferContent)}
            >
              Copy transfer content
            </button>
          </div>
          <p>
            AMOUNT TO TRANSFER: <strong>{formatVnd(bank.amountVnd)}</strong>
          </p>
        </div>
      ) : order.status === "awaiting_payment" ? (
        <p role="status">
          Bank instructions are unavailable. Contact CANE before transferring money.
        </p>
      ) : null}
      {order.status === "awaiting_payment" ? (
        <p>
          {order.bankConfirmationMode === "manual"
            ? "CANE will confirm your transfer. Your order is not automatically cancelled after the reminder time."
            : "Payment is awaiting confirmation. Check the order for the current status."}
        </p>
      ) : null}
      {copyStatus ? <p role="status">{copyStatus}</p> : null}
      {href ? (
        <a
          className={styles.primary}
          href={href}
          referrerPolicy="no-referrer"
          onClick={(event) => {
            if (
              event.button === 0 &&
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey &&
              onViewOrder(href)
            )
              event.preventDefault();
          }}
        >
          VIEW ORDER
        </a>
      ) : (
        <p role="status">
          Your order is recorded, but its viewing link is unavailable. Contact CANE with the order
          number.
        </p>
      )}
      {phone || zalo ? (
        <div className={styles.between}>
          {phone ? <a href={phone}>Call CANE</a> : null}
          {zalo ? (
            <a href={zalo} rel="noreferrer">
              Contact on Zalo
            </a>
          ) : null}
        </div>
      ) : null}
      <button className={styles.secondary} type="button" onClick={restart}>
        START A NEW ORDER
      </button>
    </div>
  );
}
