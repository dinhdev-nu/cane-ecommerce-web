"use client";
import { useLocale } from "@/components/storefront/locale";
import { useState } from "react";
import { formatOrderTime } from "../order-labels";
import { orderCopy } from "../order-copy";
import { commerceCopy } from "../../commerce-copy";
import { formatVnd } from "@/lib/money";
import type { GuestOrder } from "../types";
import styles from "./order-detail.module.css";

export function OrderPayment({ data }: { data: GuestOrder }) {
  const locale = useLocale();
  const copy = orderCopy[locale].payment;
  const common = commerceCopy[locale];
  const [copied, setCopied] = useState("");
  const bank = data.bankInstructions,
    order = data.order;
  async function copyToClipboard(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(common.copied);
    } catch {
      setCopied(copy.copyManually);
    }
  }
  if (order.status !== "awaiting_payment") return <p>{copy.status}</p>;
  return (
    <div className={styles.stack}>
      {bank ? (
        <>
          <p>
            <small>{common.bank}</small>
            <br />
            {bank.bankName}
          </p>
          <p>
            <small>{common.accountName}</small>
            <br />
            {bank.accountName}
          </p>
          <div className={styles.between}>
            <p>
              <small>{common.accountNumber}</small>
              <br />
              {bank.accountNo}
            </p>
            <button
              type="button"
              className={styles.button}
              onClick={() => void copyToClipboard(bank.accountNo)}
            >
              {common.copyAccountNumber}
            </button>
          </div>
          <div className={styles.between}>
            <p>
              <small>{common.transferContent}</small>
              <br />
              {bank.transferContent}
            </p>
            <button
              type="button"
              className={styles.button}
              onClick={() => void copyToClipboard(bank.transferContent)}
            >
              {common.copyTransferContent}
            </button>
          </div>
          <p>
            {copy.amount} <strong>{formatVnd(bank.amountVnd)}</strong>
          </p>
        </>
      ) : (
        <p role="status">{copy.instructionsUnavailable}</p>
      )}
      <p>
        {order.bankConfirmationMode === "manual"
          ? copy.manualConfirmation
          : copy.awaitingConfirmation}
      </p>
      {order.paymentReminderAt ? (
        <p>
          {copy.reminder}{" "}
          <time dateTime={order.paymentReminderAt}>
            {formatOrderTime(order.paymentReminderAt, locale)}
          </time>
        </p>
      ) : null}
      {order.expiresAt ? (
        <p>
          {copy.deadline}{" "}
          <time dateTime={order.expiresAt}>{formatOrderTime(order.expiresAt, locale)}</time>
        </p>
      ) : null}
      {copied ? <p role="status">{copied}</p> : null}
    </div>
  );
}
