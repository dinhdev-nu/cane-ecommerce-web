"use client";
import { GuestApiError } from "@/services/http/guest-client";
import { useGuestOrder } from "../hooks/use-guest-order";
import type { OrderSession as Session } from "../types";
import { OrderDetail } from "./order-detail";
import { useShop } from "../../shop/hooks/use-shop";
import { supportHref } from "../../shop/schema";
import styles from "./order-detail.module.css";

export function OrderSession({ session, active }: { session: Session | null; active: boolean }) {
  const { query, cancelOrder, cancel } = useGuestOrder(session, active);
  const shop = useShop();
  const invalid =
    !session || (query.error instanceof GuestApiError && query.error.code === "ORDER_LINK_INVALID");
  if (invalid || query.isError) {
    const phone = supportHref(shop.data?.support?.phone, "phone"),
      zalo = supportHref(shop.data?.support?.zaloUrl, "zalo");
    return (
      <div className={styles.stack} role="alert">
        <p>
          {invalid
            ? "This order link is invalid, has expired or has been replaced. Contact CANE to request a new link."
            : "We could not load your order. Your order has not been changed."}
        </p>
        {!invalid ? (
          <button
            type="button"
            className={styles.button}
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            Try again
          </button>
        ) : null}
        <div className={styles.actions}>
          {phone ? (
            <a href={phone} referrerPolicy="no-referrer">
              Call CANE
            </a>
          ) : null}
          {zalo ? (
            <a href={zalo} rel="noreferrer">
              Zalo
            </a>
          ) : null}
        </div>
        {!phone && !zalo ? (
          <p>Support details are currently unavailable. Please try again later.</p>
        ) : null}
      </div>
    );
  }
  if (!query.data)
    return (
      <p role="status" aria-live="polite">
        Loading your order…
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
