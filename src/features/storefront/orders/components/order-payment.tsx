"use client";
import { useState } from "react";
import { formatVnd } from "@/lib/money";
import type { GuestOrder } from "../types";
import styles from "./order-detail.module.css";

export function OrderPayment({ data }: { data: GuestOrder }) {
  const [copied, setCopied] = useState("");
  const bank = data.bankInstructions,
    order = data.order;
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied("Copied.");
    } catch {
      setCopied("Select the text and copy it manually.");
    }
  }
  if (order.status !== "awaiting_payment")
    return (
      <p>
        The payment badge shows the current status. Contact CANE if you need help with a payment or
        refund.
      </p>
    );
  return (
    <div className={styles.stack}>
      {bank ? (
        <>
          <p>
            <small>BANK</small>
            <br />
            {bank.bankName}
          </p>
          <p>
            <small>ACCOUNT NAME</small>
            <br />
            {bank.accountName}
          </p>
          <div className={styles.between}>
            <p>
              <small>ACCOUNT NUMBER</small>
              <br />
              {bank.accountNo}
            </p>
            <button
              type="button"
              className={styles.button}
              onClick={() => void copy(bank.accountNo)}
            >
              Copy account number
            </button>
          </div>
          <div className={styles.between}>
            <p>
              <small>TRANSFER CONTENT</small>
              <br />
              {bank.transferContent}
            </p>
            <button
              type="button"
              className={styles.button}
              onClick={() => void copy(bank.transferContent)}
            >
              Copy transfer content
            </button>
          </div>
          <p>
            AMOUNT: <strong>{formatVnd(bank.amountVnd)}</strong>
          </p>
        </>
      ) : (
        <p role="status">
          Bank instructions are unavailable. Contact CANE before transferring money.
        </p>
      )}
      <p>
        {order.bankConfirmationMode === "manual"
          ? "CANE will check and confirm your transfer. The reminder time does not automatically cancel your order."
          : "Payment is awaiting confirmation. Refresh this page for the current status."}
      </p>
      {order.paymentReminderAt ? (
        <p>
          Reminder time:{" "}
          <time dateTime={order.paymentReminderAt}>
            {new Date(order.paymentReminderAt).toLocaleString()}
          </time>
        </p>
      ) : null}
      {order.expiresAt ? (
        <p>
          Payment deadline:{" "}
          <time dateTime={order.expiresAt}>{new Date(order.expiresAt).toLocaleString()}</time>
        </p>
      ) : null}
      {copied ? <p role="status">{copied}</p> : null}
    </div>
  );
}
