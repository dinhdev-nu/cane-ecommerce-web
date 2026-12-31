import Image from "next/image";
import type { ReactNode } from "react";
import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import type { ProductImage } from "../catalog/types";
import { commerceCopy, displayAmount } from "../commerce-copy";
import { supportHref, type Shop } from "../shop/schema";
import { orderLabels } from "../orders/order-labels";
import type { OrderResult } from "../checkout/types";
import panel from "./panel.module.css";
import styles from "./order-summary.module.css";

export function ContactLinks({
  support,
  fallback,
}: {
  support: Shop["support"] | undefined;
  fallback?: ReactNode;
}) {
  const locale = useLocale();
  const copy = commerceCopy[locale];
  const phone = supportHref(support?.phone, "phone"),
    zalo = supportHref(support?.zaloUrl, "zalo");
  if (!phone && !zalo && !fallback) return null;
  return (
    <div className={panel.contacts}>
      {phone && (
        <a href={phone} referrerPolicy="no-referrer">
          <PanelIcon name="phone" />
          {copy.callCane}
        </a>
      )}
      {zalo && (
        <a href={zalo} rel="noreferrer" referrerPolicy="no-referrer">
          <PanelIcon name="chat" />
          {copy.contactZalo}
        </a>
      )}
      {!phone && !zalo && fallback}
    </div>
  );
}

export function StatusBadge({ status }: { status: OrderResult["order"]["status"] }) {
  const label = orderLabels[useLocale()][status];
  const pending = status === "awaiting_payment" || status === "preparing";
  return (
    <span className={styles.badge} data-status={status}>
      {status !== "cancelled" && (
        <PanelIcon name={status === "shipping" ? "truck" : pending ? "clock" : "check"} />
      )}
      {label}
    </span>
  );
}

export function OrderStatusRow({
  order,
  fulfillment,
}: {
  order: Pick<OrderResult["order"], "status" | "paymentStatus">;
  fulfillment: string;
}) {
  const locale = useLocale(),
    copy = commerceCopy[locale];
  return (
    <dl className={styles.status}>
      <div>
        <dt>{copy.status}</dt>
        <dd>
          <StatusBadge status={order.status} />
        </dd>
      </div>
      <div>
        <dt>{copy.payment}</dt>
        <dd>
          <span className={styles.payment}>{orderLabels[locale][order.paymentStatus]}</span>
        </dd>
      </div>
      <div>
        <dt>{copy.method}</dt>
        <dd>{fulfillment}</dd>
      </div>
    </dl>
  );
}

type Amounts = {
  subtotalVnd: number | null;
  shippingFeeVnd: number | null;
  totalVnd: number | null;
};
export function Totals({
  amounts,
  fee,
  compact = false,
}: {
  amounts: Amounts;
  fee: string;
  compact?: boolean;
}) {
  const locale = useLocale();
  const copy = commerceCopy[locale];
  const rows = [
    [copy.subtotal, amounts.subtotalVnd],
    [fee, amounts.shippingFeeVnd],
    [copy.total, amounts.totalVnd],
  ] as const;
  return (
    <dl className={compact ? styles.compact : styles.totals}>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value === null ? "—" : displayAmount(value, locale)}</dd>
        </div>
      ))}
    </dl>
  );
}

type ItemProps = {
  item: { quantity: number; unitPriceVnd: number | null; lineTotalVnd: number | null };
  name: string;
  unit?: string;
  image?: ProductImage;
  compact?: boolean;
  children?: ReactNode;
};
export function SummaryItem({ item, name, unit, image, children, compact }: ItemProps) {
  const locale = useLocale();
  const copy = commerceCopy[locale];
  return (
    <li className={compact ? styles.shortItem : styles.item}>
      {!compact && image && <Image src={image.src} width={42} height={56} alt="" />}
      <div className={styles.product}>
        <span>{name}</span>
        <small>
          {unit && unit + " · "}
          {item.quantity} ×{" "}
          {item.unitPriceVnd === null
            ? copy.priceUnavailable
            : displayAmount(item.unitPriceVnd, locale)}
        </small>
      </div>
      <span className={styles.price}>
        {item.lineTotalVnd === null ? "—" : displayAmount(item.lineTotalVnd, locale)}
      </span>
      {children && <div className={styles.issue}>{children}</div>}
    </li>
  );
}
