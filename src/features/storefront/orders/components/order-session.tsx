"use client";
import { useLocale } from "@/components/storefront/locale";
import { GuestApiError } from "@/services/http/guest-client";
import { useGuestOrder } from "../hooks/use-guest-order";
import { orderCopy } from "../order-copy";
import { commerceCopy } from "../../commerce-copy";
import type { OrderSession as Session } from "../types";
import { OrderDetail } from "./order-detail";
import { useShop } from "../../shop/hooks/use-shop";
import { supportHref } from "../../shop/schema";
import styles from "./order-detail.module.css";

export function OrderSession({ session, active }: { session: Session | null; active: boolean }) {
  const { query, cancelOrder, cancel } = useGuestOrder(session, active);
  const shop = useShop();
  const locale = useLocale();
  const copy = orderCopy[locale].session;
  const common = commerceCopy[locale];
  const invalid =
    !session || (query.error instanceof GuestApiError && query.error.code === "ORDER_LINK_INVALID");
  if (invalid || query.isError) {
    const phone = supportHref(shop.data?.support?.phone, "phone"),
      zalo = supportHref(shop.data?.support?.zaloUrl, "zalo");
    return (
      <div className={styles.stack} role="alert">
        <p>{invalid ? copy.invalidLink : copy.loadFailed}</p>
        {!invalid ? (
          <button
            type="button"
            className={styles.button}
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            {copy.retry}
          </button>
        ) : null}
        <div className={styles.actions}>
          {phone ? (
            <a href={phone} referrerPolicy="no-referrer">
              {common.callCane}
            </a>
          ) : null}
          {zalo ? (
            <a href={zalo} rel="noreferrer">
              Zalo
            </a>
          ) : null}
        </div>
        {!phone && !zalo ? <p>{copy.supportUnavailable}</p> : null}
      </div>
    );
  }
  if (!query.data)
    return (
      <p role="status" aria-live="polite">
        {copy.loading}
      </p>
    );
  return (
    <OrderDetail
      data={query.data}
      refreshing={query.isFetching}
      refresh={() => void query.refetch()}
      cancelOrder={cancelOrder}
      cancel={cancel}
    />
  );
}
