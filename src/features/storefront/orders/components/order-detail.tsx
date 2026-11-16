"use client";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { formatVnd } from "@/lib/money";
import { supportHref } from "../../shop/schema";
import { canRequestCancel } from "../session";
import { OrderPayment } from "./order-payment";
import type { GuestOrder } from "../types";
import styles from "./order-detail.module.css";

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
const tabs = ["Details", "Payment", "Updates"] as const;
type Props = {
  data: GuestOrder;
  refreshing: boolean;
  refresh: () => void;
  cancelOrder: (reason: string) => Promise<void>;
  cancel: { state: "idle" | "sending" | "sent" | "error"; message?: string };
};

export function OrderDetail({ data, refreshing, refresh, cancelOrder, cancel }: Props) {
  const { order } = data;
  const [tab, setTab] = useState(0),
    [confirming, setConfirming] = useState(false),
    [reason, setReason] = useState("");
  const id = useId(),
    tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const phone = supportHref(data.support?.phone, "phone"),
    zalo = supportHref(data.support?.zaloUrl, "zalo");
  const requested = order.cancelRequested || cancel.state === "sent";
  const canCancel = canRequestCancel(order.status, requested);
  function keyboard(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % 3
        : event.key === "ArrowLeft"
          ? (index + 2) % 3
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? 2
              : null;
    if (next === null) return;
    event.preventDefault();
    setTab(next);
    tabRefs.current[next]?.focus();
  }
  return (
    <div className={styles.stack}>
      <p className={styles.reference}>{order.orderNumber}</p>
      <div className={styles.between}>
        <div className={styles.badges}>
          <strong className={styles.badge}>{labels[order.status]}</strong>
          <span className={styles.outline}>{labels[order.paymentStatus]}</span>
        </div>
        <span>{order.fulfillmentMethod === "pickup" ? "Pickup" : "Delivery"}</span>
      </div>
      {order.deliveryIssue ? (
        <p role="status" className={styles.notice}>
          The delivery needs attention. Contact CANE for help.
        </p>
      ) : null}
      {order.cancelKind ? (
        <p className={styles.notice}>
          {order.cancelKind === "delivery_failed"
            ? "This order was closed after unsuccessful delivery."
            : "This order was cancelled before handover."}
        </p>
      ) : null}
      <div className={styles.tabs} role="tablist" aria-label="Order information">
        {tabs.map((label, index) => (
          <button
            key={label}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={tab === index}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={tab === index ? 0 : -1}
            onClick={() => setTab(index)}
            onKeyDown={(event) => keyboard(event, index)}
          >
            {label}
          </button>
        ))}
      </div>
      <section
        id={`${id}-panel-0`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-0`}
        hidden={tab !== 0}
        tabIndex={0}
        className={styles.stack}
      >
        <ul className={styles.items}>
          {order.items.map((item, index) => (
            <li key={index}>
              <div>
                <strong>{item.name}</strong>
                <small>
                  {item.unitLabel} · {item.quantity} × {formatVnd(item.unitPriceVnd)}
                </small>
              </div>
              <span>{formatVnd(item.lineTotalVnd)}</span>
            </li>
          ))}
        </ul>
        <dl className={styles.totals}>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatVnd(order.totals.subtotalVnd)}</dd>
          </div>
          <div>
            <dt>{order.fulfillmentMethod === "pickup" ? "Pickup" : "Delivery"}</dt>
            <dd>{formatVnd(order.totals.shippingFeeVnd)}</dd>
          </div>
          <div>
            <dt>TOTAL</dt>
            <dd>{formatVnd(order.totals.totalVnd)}</dd>
          </div>
        </dl>
        <p>
          <small>{order.fulfillmentMethod === "pickup" ? "PICKUP" : "DELIVERY TO"}</small>
          <br />
          {order.recipient.name} · {order.recipient.phoneMasked}
          <br />
          {order.addressSummary}
        </p>
      </section>
      <section
        id={`${id}-panel-1`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-1`}
        hidden={tab !== 1}
        tabIndex={0}
      >
        <OrderPayment data={data} />
      </section>
      <section
        id={`${id}-panel-2`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-2`}
        hidden={tab !== 2}
        tabIndex={0}
      >
        {data.timeline.length ? (
          <ol className={styles.timeline}>
            {data.timeline.map((event, index) => (
              <li key={index}>
                <strong>{event.label}</strong>
                <time dateTime={event.at}>{new Date(event.at).toLocaleString()}</time>
              </li>
            ))}
          </ol>
        ) : (
          <p>No public updates yet.</p>
        )}
      </section>
      {requested ? (
        <p role="status" className={styles.notice}>
          Cancellation requested. CANE will review it. Your order has not been cancelled by this
          request.
        </p>
      ) : null}
      {confirming && canCancel ? (
        <form
          className={styles.stack}
          onSubmit={(event) => {
            event.preventDefault();
            void cancelOrder(reason);
          }}
        >
          <p>This asks CANE to review your request. It does not cancel the order immediately.</p>
          <label className={styles.field}>
            Reason (optional)
            <textarea
              value={reason}
              maxLength={1000}
              disabled={cancel.state === "sending"}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
            />
          </label>
          <div className={styles.between}>
            <button
              className={styles.button}
              type="button"
              disabled={cancel.state === "sending"}
              onClick={() => setConfirming(false)}
            >
              Keep order
            </button>
            <button className={styles.primary} disabled={cancel.state === "sending"} type="submit">
              {cancel.state === "sending" ? "Sending…" : "Send cancellation request"}
            </button>
          </div>
        </form>
      ) : null}
      {cancel.state === "error" ? (
        <p role="alert" className={styles.notice}>
          {cancel.message}
        </p>
      ) : null}
      <div className={styles.actions}>
        {phone ? (
          <a href={phone} referrerPolicy="no-referrer">
            Call CANE
          </a>
        ) : null}
        {zalo ? (
          <a href={zalo} rel="noreferrer" referrerPolicy="no-referrer">
            Zalo
          </a>
        ) : null}
        {canCancel && !confirming ? (
          <button type="button" className={styles.button} onClick={() => setConfirming(true)}>
            Request cancel
          </button>
        ) : null}
      </div>
      {!phone && !zalo ? <p>Support details are currently unavailable. Try again later.</p> : null}
      <div className={styles.between}>
        <small>
          {order.status === "awaiting_payment"
            ? "Automatic updates run for up to five minutes while this view is open."
            : "Refresh to see the latest update."}
        </small>
        <button
          className={styles.button}
          disabled={refreshing || cancel.state === "sending"}
          type="button"
          onClick={refresh}
        >
          {refreshing ? "Refreshing…" : "Refresh order"}
        </button>
      </div>
    </div>
  );
}
