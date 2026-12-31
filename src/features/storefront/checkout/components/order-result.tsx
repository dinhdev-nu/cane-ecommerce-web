"use client";
import Image from "next/image";
import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { storefrontAssets } from "@/config/storefront/assets";
import { localizedPath } from "@/lib/storefront-locale";
import { commerceCopy, displayAmount } from "../../commerce-copy";
import { ContactLinks, OrderStatusRow, StatusBadge, Totals } from "../../commerce/order-summary";
import { BankCard } from "../../commerce/bank-card";
import { isAwaitingTransfer } from "../../commerce/bank-transfer";
import { CopyFields } from "../../commerce/copy-fields";
import { Notice } from "../../commerce/panel";
import panel from "../../commerce/panel.module.css";
import { checkoutCopy } from "../checkout-copy";
import { orderLabels } from "../../orders/order-labels";
import type { Shop } from "../../shop/schema";
import { orderViewHref } from "../schema";
import type { OrderResult as Result } from "../types";
import styles from "./order-result.module.css";

const juice = storefrontAssets.images["contact-juice"];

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
  const locale = useLocale(),
    copy = checkoutCopy[locale],
    common = commerceCopy[locale];
  const { order, bankInstructions: bank } = result;
  const href = orderViewHref(result.viewUrl, window.location.origin);
  const pickup = order.fulfillmentMethod === "pickup";
  const fee = pickup ? copy.pickupFee : copy.deliveryFee;
  const fulfillment = pickup ? copy.pickup : common.delivery;
  const awaiting = isAwaitingTransfer(order);
  const reference = (
    <CopyFields
      fields={[
        {
          label: awaiting ? copy.shortOrderId : copy.orderId,
          action: copy.result.copyOrderNumber,
          value: order.orderNumber,
        },
      ]}
    />
  );
  const contact = <ContactLinks support={support} />;
  const again = (
    <button className={panel.button} type="button" onClick={restart}>
      {copy.result.newOrder}
    </button>
  );
  return (
    <div className={styles.result} data-panel-flow="">
      {awaiting ? (
        <>
          <OrderStatusRow order={order} fulfillment={fulfillment} />
          <div className={styles.fees}>
            <span>
              {copy.itemTotal} <strong>{displayAmount(order.subtotalVnd, locale)}</strong>
            </span>
            <span>
              {fee} <strong>{displayAmount(order.shippingFeeVnd, locale)}</strong>
            </span>
          </div>
          {bank ? (
            <>
              <BankCard bank={bank} reference />
              <div className={panel.note + " " + styles.manual}>
                <PanelIcon name="clock" />
                <p>
                  {order.bankConfirmationMode === "manual"
                    ? copy.result.manualConfirmation
                    : copy.result.awaitingConfirmation}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className={panel.card + " " + styles.noBank}>
                {reference}
                <p>
                  {copy.totalLabel}
                  <strong>{displayAmount(order.totalVnd, locale)}</strong>
                </p>
              </div>
              <Notice title={common.noBank}>
                {!href && <p>{copy.result.linkUnavailable}</p>}
                {common.bankContact}
              </Notice>
            </>
          )}
        </>
      ) : (
        <>
          <div className={styles.confirmed}>
            <Image
              data-panel-mascot={order.status === "confirmed" ? "" : undefined}
              src={juice.src}
              width={juice.width}
              height={juice.height}
              sizes="(min-width: 64.0625rem) 103px, 82px"
              alt=""
            />
            <div>
              <StatusBadge status={order.status} />
              {order.status === "confirmed" && order.paymentStatus === "unpaid" && (
                <p>{pickup ? copy.review.cashOnPickup : copy.review.cashOnDelivery}</p>
              )}
            </div>
          </div>
          {reference}
          <div className={styles.delivery}>
            <span>{fulfillment}</span>
            <span>{orderLabels[locale][order.paymentStatus]}</span>
          </div>
          <div className={panel.card}>
            <Totals amounts={order} fee={fee} />
          </div>
        </>
      )}
      {href ? (
        <div className={styles.actions}>
          <a
            className={panel.primary}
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
          {again}
          {contact}
        </div>
      ) : (
        <>
          {(!awaiting || bank) && <Notice>{copy.result.linkUnavailable}</Notice>}
          <div className={panel.row}>
            {contact}
            {again}
          </div>
        </>
      )}
    </div>
  );
}
