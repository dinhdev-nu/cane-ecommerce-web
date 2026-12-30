"use client";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import {
  formatOrderTime,
  orderItemName,
  orderUnitLabel,
  timelineLabel,
  timelineMarker,
} from "../order-labels";
import { orderCopy } from "../order-copy";
import { commerceCopy } from "../../commerce-copy";
import { ContactLinks, OrderStatusRow, SummaryItem, Totals } from "../../commerce/order-summary";
import { Notice, PanelNote } from "../../commerce/panel";
import panel from "../../commerce/panel.module.css";
import { localizedProducts } from "../../catalog/catalog";
import { OrderPayment } from "./order-payment";
import type { CancelState, GuestOrder } from "../types";
import styles from "./order-detail.module.css";

type Props = {
  data: GuestOrder;
  refreshing: boolean;
  refresh: () => void;
  cancelOrder: (reason: string) => Promise<void>;
  cancel: CancelState;
  requested: boolean;
  canCancel: boolean;
  reason: string;
  setReason: (next: string) => void;
  confirming: boolean;
  setConfirming: (next: boolean) => void;
};

function Items({ order, compact }: { order: GuestOrder["order"]; compact: boolean }) {
  const locale = useLocale(),
    copy = orderCopy[locale].details;
  const products = localizedProducts(locale);
  return (
    <>
      <ul className={styles.items}>
        {order.items.map((item, index) => {
          // Historical lines carry a name and pack size, not a live catalog SKU.
          const name = orderItemName(item.name, locale);
          const image = products.find((p) => p.name === name)?.image;
          return (
            <SummaryItem
              key={index}
              item={item}
              name={name}
              unit={orderUnitLabel(item.unitLabel, locale)}
              image={image}
              compact={compact}
            />
          );
        })}
      </ul>
      <Totals amounts={order.totals} fee={copy.fee[order.fulfillmentMethod]} compact={compact} />
      <div className={styles.recipient}>
        <PanelIcon name="pin" size={21} />
        <div>
          <p>{copy.destination[order.fulfillmentMethod]}</p>
          <strong>
            {order.recipient.name} · {order.recipient.phoneMasked}
          </strong>
          {order.addressSummary}
        </div>
      </div>
    </>
  );
}
function Timeline({ data }: { data: GuestOrder }) {
  const locale = useLocale();
  if (!data.timeline.length) return <PanelNote>{orderCopy[locale].details.noUpdates}</PanelNote>;
  return (
    <ol className={styles.timeline}>
      {data.timeline.map((event, i) => {
        const marker = timelineMarker(event.label, data.order.status);
        return (
          <li key={i}>
            {marker === "dot" ? (
              <span className={styles.closure} aria-hidden="true" />
            ) : (
              <span>
                <PanelIcon name={marker} size={12} />
              </span>
            )}
            <strong>{timelineLabel(event.label, locale)}</strong>
            <time dateTime={event.at}>{formatOrderTime(event.at, locale)}</time>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetail({
  data,
  refreshing,
  refresh,
  cancelOrder,
  cancel,
  requested,
  canCancel,
  confirming,
  reason,
  setReason,
  setConfirming,
}: Props) {
  const { order } = data,
    locale = useLocale(),
    { details: copy, cancellation } = orderCopy[locale];
  const fulfillment =
    order.fulfillmentMethod === "pickup" ? copy.pickup : commerceCopy[locale].delivery;
  const [tab, setTab] = useState(0);
  const id = useId(),
    tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sending = cancel.state === "sending";
  const cancelForm = useRef<HTMLFormElement>(null);
  const hasError = cancel.state === "error";
  useLayoutEffect(() => {
    const viewport = cancelForm.current?.closest("[data-panel-scroll]");
    if (viewport && confirming) viewport.scrollTop = viewport.scrollHeight;
  }, [confirming, hasError]);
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
  const contacts = (
    <ContactLinks
      support={data.support}
      fallback={
        <Notice inline icon="info">
          {copy.supportUnavailable}
        </Notice>
      }
    />
  );
  const reload = (
    <button
      type="button"
      className={confirming ? panel.link : panel.button}
      disabled={refreshing || sending}
      onClick={refresh}
    >
      <PanelIcon name="refresh" />
      {refreshing ? copy.refreshing : copy.refresh}
    </button>
  );
  const error = hasError ? (
    <Notice inline role="alert">
      {cancellation.errors[cancel.error]}
    </Notice>
  ) : null;
  return (
    <div className={styles.detail} data-panel-flow="" data-confirming={confirming || undefined}>
      <OrderStatusRow order={order} fulfillment={fulfillment} />
      {order.cancelKind && <Notice icon="info">{copy.closed[order.cancelKind]}</Notice>}
      <div className={panel.choices + " " + styles.tabs} role="tablist" aria-label={copy.tabList}>
        {copy.tabs.map((label, index) => (
          <button
            key={label}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            id={id + "-tab-" + index}
            role="tab"
            type="button"
            aria-selected={tab === index}
            aria-controls={id + "-panel-" + index}
            tabIndex={tab === index ? 0 : -1}
            onClick={() => setTab(index)}
            onKeyDown={(e) => keyboard(e, index)}
          >
            {label}
          </button>
        ))}
      </div>
      {[
        <Items key="items" order={order} compact={confirming} />,
        <OrderPayment key="payment" data={data} />,
        <Timeline key="timeline" data={data} />,
      ].map((content, i) => (
        <section
          key={i}
          role="tabpanel"
          id={id + "-panel-" + i}
          aria-labelledby={id + "-tab-" + i}
          hidden={tab !== i}
          tabIndex={0}
          className={styles.tab}
          data-section={["items", "payment", "timeline"][i]}
          data-panel-flow=""
        >
          {tab === i && content}
        </section>
      ))}
      {order.deliveryIssue && (
        <div className={styles.issue}>
          <Notice title={copy.deliveryIssue}>{contacts}</Notice>
        </div>
      )}
      {requested && <Notice icon="clock">{cancellation.requested}</Notice>}
      {confirming ? (
        <form
          ref={cancelForm}
          className={styles.cancel}
          data-panel-flow=""
          onSubmit={(e) => {
            e.preventDefault();
            void cancelOrder(reason);
          }}
        >
          <h3>{cancellation.request}</h3>
          <div className={panel.row + " " + styles.prompt} data-error={error ? true : undefined}>
            {error ?? <PanelNote>{cancellation.confirmation}</PanelNote>}
            {error && reload}
          </div>
          <div className={panel.field}>
            <label>
              {cancellation.reason}
              <textarea
                rows={1}
                maxLength={1000}
                value={reason}
                disabled={sending}
                onChange={(e) => setReason(e.target.value)}
              />
            </label>
          </div>
          <div className={panel.row}>
            {!order.deliveryIssue && contacts}
            {!error && reload}
          </div>
          <div className={styles.actions}>
            <button
              className={panel.button}
              type="button"
              disabled={sending}
              onClick={() => setConfirming(false)}
            >
              {cancellation.keep}
            </button>
            <button
              className={panel.primary}
              type="submit"
              disabled={sending || (refreshing && !!error)}
            >
              {sending ? cancellation.sending : cancellation.send}
            </button>
          </div>
        </form>
      ) : (
        <>
          {error}
          {(!order.deliveryIssue || canCancel) && (
            <div className={panel.row + " " + styles.help}>
              {!order.deliveryIssue && contacts}
              {canCancel && (
                <button type="button" className={panel.button} onClick={() => setConfirming(true)}>
                  {cancellation.request}
                </button>
              )}
            </div>
          )}
          <div className={panel.row + " " + styles.refresh}>
            <small>
              {order.status === "awaiting_payment" ? copy.automaticUpdates : copy.manualUpdates}
            </small>
            {reload}
          </div>
        </>
      )}
    </div>
  );
}
