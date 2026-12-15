"use client";
import { useLocale } from "@/components/storefront/locale";
import {
  formatOrderTime,
  orderItemName,
  orderLabels,
  orderUnitLabel,
  timelineLabel,
} from "../order-labels";
import { orderCopy } from "../order-copy";
import { commerceCopy } from "../../commerce-copy";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { formatVnd } from "@/lib/money";
import { supportHref } from "../../shop/schema";
import { canRequestCancel } from "../session";
import { OrderPayment } from "./order-payment";
import type { CancelState, GuestOrder } from "../types";
import styles from "./order-detail.module.css";

type Props = {
  data: GuestOrder;
  refreshing: boolean;
  refresh: () => void;
  cancelOrder: (reason: string) => Promise<void>;
  cancel: CancelState;
};

export function OrderDetail({ data, refreshing, refresh, cancelOrder, cancel }: Props) {
  const { order } = data;
  const locale = useLocale();
  const { details: copy, cancellation } = orderCopy[locale];
  const common = commerceCopy[locale];
  const labels = orderLabels[locale];
  const fulfillment = order.fulfillmentMethod === "pickup" ? copy.pickup : common.delivery;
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
        <span>{fulfillment}</span>
      </div>
      {order.deliveryIssue ? (
        <p role="status" className={styles.notice}>
          {copy.deliveryIssue}
        </p>
      ) : null}
      {order.cancelKind ? <p className={styles.notice}>{copy.closed[order.cancelKind]}</p> : null}
      <div className={styles.tabs} role="tablist" aria-label={copy.tabList}>
        {copy.tabs.map((label, index) => (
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
                <strong>{orderItemName(item.name, locale)}</strong>
                <small>
                  {orderUnitLabel(item.unitLabel, locale)} · {item.quantity} ×{" "}
                  {formatVnd(item.unitPriceVnd)}
                </small>
              </div>
              <span>{formatVnd(item.lineTotalVnd)}</span>
            </li>
          ))}
        </ul>
        <dl className={styles.totals}>
          <div>
            <dt>{common.subtotal}</dt>
            <dd>{formatVnd(order.totals.subtotalVnd)}</dd>
          </div>
          <div>
            <dt>{copy.fee[order.fulfillmentMethod]}</dt>
            <dd>{formatVnd(order.totals.shippingFeeVnd)}</dd>
          </div>
          <div>
            <dt>{common.total}</dt>
            <dd>{formatVnd(order.totals.totalVnd)}</dd>
          </div>
        </dl>
        <p>
          <small>{copy.destination[order.fulfillmentMethod]}</small>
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
                <strong>{timelineLabel(event.label, locale)}</strong>
                <time dateTime={event.at}>{formatOrderTime(event.at, locale)}</time>
              </li>
            ))}
          </ol>
        ) : (
          <p>{copy.noUpdates}</p>
        )}
      </section>
      {requested ? (
        <p role="status" className={styles.notice}>
          {cancellation.requested}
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
          <p>{cancellation.confirmation}</p>
          <label className={styles.field}>
            {cancellation.reason}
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
              {cancellation.keep}
            </button>
            <button className={styles.primary} disabled={cancel.state === "sending"} type="submit">
              {cancel.state === "sending" ? cancellation.sending : cancellation.send}
            </button>
          </div>
        </form>
      ) : null}
      {cancel.state === "error" ? (
        <p role="alert" className={styles.notice}>
          {cancellation.errors[cancel.error]}
        </p>
      ) : null}
      <div className={styles.actions}>
        {phone ? (
          <a href={phone} referrerPolicy="no-referrer">
            {common.callCane}
          </a>
        ) : null}
        {zalo ? (
          <a href={zalo} rel="noreferrer" referrerPolicy="no-referrer">
            Zalo
          </a>
        ) : null}
        {canCancel && !confirming ? (
          <button type="button" className={styles.button} onClick={() => setConfirming(true)}>
            {cancellation.request}
          </button>
        ) : null}
      </div>
      {!phone && !zalo ? <p>{copy.supportUnavailable}</p> : null}
      <div className={styles.between}>
        <small>
          {order.status === "awaiting_payment" ? copy.automaticUpdates : copy.manualUpdates}
        </small>
        <button
          className={styles.button}
          disabled={refreshing || cancel.state === "sending"}
          type="button"
          onClick={refresh}
        >
          {refreshing ? copy.refreshing : copy.refresh}
        </button>
      </div>
    </div>
  );
}
