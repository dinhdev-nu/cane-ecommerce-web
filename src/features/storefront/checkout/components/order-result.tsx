"use client";
import { useLocale } from "@/components/storefront/locale";
import { commerceCopy } from "../../commerce-copy";
import { checkoutCopy } from "../checkout-copy";
import { localizedPath } from "@/lib/storefront-locale";
import { useState } from "react";
import { formatVnd } from "@/lib/money";
import { supportHref, type Shop } from "../../shop/schema";
import { orderLabels } from "../../orders/order-labels";
import { orderViewHref } from "../schema";
import type { OrderResult as Result } from "../types";
import styles from "./checkout-dialog.module.css";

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
  const locale = useLocale();
  const copy = checkoutCopy[locale];
  const common = commerceCopy[locale];
  const labels = orderLabels[locale];
  const [copyStatus, setCopyStatus] = useState("");
  const { order, bankInstructions: bank } = result;
  const href = orderViewHref(result.viewUrl, window.location.origin);
  const phone = supportHref(support?.phone, "phone"),
    zalo = supportHref(support?.zaloUrl, "zalo");
  async function copyToClipboard(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(common.copied);
    } catch {
      setCopyStatus(copy.result.copyFailed);
    }
  }
  return (
    <div className={styles.stack}>
      <div className={styles.between}>
        <strong className={styles.badge}>{labels[order.status]}</strong>
        <span>{order.fulfillmentMethod === "pickup" ? copy.pickup : common.delivery}</span>
      </div>
      <p>
        {copy.result.payment} <strong>{labels[order.paymentStatus]}</strong>
      </p>
      <div className={styles.between}>
        <div>
          <small>{copy.result.reference}</small>
          <p className={styles.reference}>{order.orderNumber}</p>
        </div>
        <button
          className={styles.secondary}
          type="button"
          onClick={() => void copyToClipboard(order.orderNumber)}
        >
          {copy.result.copyOrderNumber}
        </button>
      </div>
      <dl className={styles.totals}>
        <div>
          <dt>{common.subtotal}</dt>
          <dd>{formatVnd(order.subtotalVnd)}</dd>
        </div>
        <div>
          <dt>{order.fulfillmentMethod === "pickup" ? copy.pickupFee : copy.deliveryFee}</dt>
          <dd>{formatVnd(order.shippingFeeVnd)}</dd>
        </div>
        <div>
          <dt>{common.total}</dt>
          <dd>{formatVnd(order.totalVnd)}</dd>
        </div>
      </dl>
      {bank ? (
        <div className={`${styles.notice} ${styles.stack}`}>
          <div className={styles.columns}>
            <div>
              <small>{common.bank}</small>
              <p>{bank.bankName}</p>
            </div>
            <div>
              <small>{common.accountName}</small>
              <p>{bank.accountName}</p>
            </div>
          </div>
          <div className={styles.between}>
            <div>
              <small>{common.accountNumber}</small>
              <p className={styles.reference}>{bank.accountNo}</p>
            </div>
            <button
              className={styles.secondary}
              type="button"
              onClick={() => void copyToClipboard(bank.accountNo)}
            >
              {common.copyAccountNumber}
            </button>
          </div>
          <div className={styles.between}>
            <div>
              <small>{common.transferContent}</small>
              <p>{bank.transferContent}</p>
            </div>
            <button
              className={styles.secondary}
              type="button"
              onClick={() => void copyToClipboard(bank.transferContent)}
            >
              {common.copyTransferContent}
            </button>
          </div>
          <p>
            {copy.result.amount} <strong>{formatVnd(bank.amountVnd)}</strong>
          </p>
        </div>
      ) : order.status === "awaiting_payment" ? (
        <p role="status">{copy.result.bankUnavailable}</p>
      ) : null}
      {order.status === "awaiting_payment" ? (
        <p>
          {order.bankConfirmationMode === "manual"
            ? copy.result.manualConfirmation
            : copy.result.awaitingConfirmation}
        </p>
      ) : null}
      {copyStatus ? <p role="status">{copyStatus}</p> : null}
      {href ? (
        <a
          className={styles.primary}
          href={localizedPath(href, locale)}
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
          {copy.result.viewOrder}
        </a>
      ) : (
        <p role="status">{copy.result.linkUnavailable}</p>
      )}
      {phone || zalo ? (
        <div className={styles.between}>
          {phone ? <a href={phone}>{common.callCane}</a> : null}
          {zalo ? (
            <a href={zalo} rel="noreferrer">
              {copy.contactZalo}
            </a>
          ) : null}
        </div>
      ) : null}
      <button className={styles.secondary} type="button" onClick={restart}>
        {copy.result.newOrder}
      </button>
    </div>
  );
}
