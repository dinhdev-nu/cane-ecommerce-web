"use client";
import { useState } from "react";
import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { GuestApiError } from "@/services/http/guest-client";
import { useGuestOrder } from "../hooks/use-guest-order";
import { orderCopy } from "../order-copy";
import type { OrderSession as Session, CancelState } from "../types";
import { OrderDetail } from "./order-detail";
import { canRequestCancel } from "../session";
import { useShop } from "../../shop/hooks/use-shop";
import { ContactLinks } from "../../commerce/order-summary";
import { Notice, PanelHeader, PanelNote } from "../../commerce/panel";
import panel from "../../commerce/panel.module.css";
import styles from "./order-detail.module.css";

export function OrderSession({
  session,
  active,
  onClose,
}: {
  session: Session | null;
  active: boolean;
  onClose: () => void;
}) {
  const { query, cancelOrder, cancel } = useGuestOrder(session, active);
  const shop = useShop();
  const locale = useLocale(),
    copy = orderCopy[locale];
  const [confirming, setConfirming] = useState(false);
  // Keep drafts in this keyed session, including across a failed refresh.
  const [reason, setReason] = useState("");
  const [reviewedError, setReviewedError] = useState<CancelState | null>(null);
  async function refresh() {
    const result = await query.refetch();
    if (result.isSuccess && cancel.state === "error") setReviewedError(cancel);
  }
  const invalid =
    !session || (query.error instanceof GuestApiError && query.error.code === "ORDER_LINK_INVALID");
  const failed = invalid || query.isError;
  const data = failed ? undefined : query.data;
  const requested = !!data?.order.cancelRequested || cancel.state === "sent";
  const canCancel = !!data && canRequestCancel(data.order.status, requested);
  const showForm = confirming && canCancel;
  return (
    <>
      <PanelHeader
        id="order-dialog-title"
        closeLabel={copy.dialog.close}
        onClose={onClose}
        kicker={
          data ? (
            <>
              {copy.orderNumber}
              {"   ·   "}
              <span>{data.order.orderNumber}</span>
            </>
          ) : (
            "CANE   ·   " + copy.lookup
          )
        }
      >
        {showForm ? copy.cancelTitle : copy.dialog.title}
      </PanelHeader>
      {failed ? (
        <div className={styles.failure}>
          <Notice role="alert" title={invalid ? undefined : copy.loadTitle}>
            {invalid ? copy.session.invalidLink : copy.session.loadFailed}
          </Notice>
          {!invalid && (
            <button
              type="button"
              className={panel.primary}
              onClick={() => void refresh()}
              disabled={query.isFetching}
            >
              <PanelIcon name="refresh" size={20} />
              {copy.session.retry}
            </button>
          )}
          <ContactLinks
            support={shop.data?.support}
            fallback={
              <Notice inline icon="info">
                {copy.session.supportUnavailable}
              </Notice>
            }
          />
        </div>
      ) : !data ? (
        <PanelNote role="status" icon="clock">
          {copy.session.loading}
        </PanelNote>
      ) : (
        <OrderDetail
          data={data}
          refreshing={query.isFetching}
          refresh={() => void refresh()}
          cancelOrder={cancelOrder}
          cancel={reviewedError === cancel ? { state: "idle" } : cancel}
          reason={reason}
          setReason={setReason}
          requested={requested}
          canCancel={canCancel}
          confirming={showForm}
          setConfirming={setConfirming}
        />
      )}
    </>
  );
}
