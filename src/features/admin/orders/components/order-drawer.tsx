"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminDialog } from "@/components/admin/ui/dialog";
import { AdminError } from "@/components/admin/ui/notice";
import { readOrder } from "../api";
import { money, moment, paymentLabels, statusLabels } from "../utils";
import { OrderActionDialog, actionLabels, type OrderAction } from "./order-action";
import type { OrderDetail } from "../types";
import { availableActions } from "../actions";
import { CopyId } from "@/components/admin/ui/copy-id";
import { AdminApiError } from "@/services/http/admin/client";
import { OrderProgress } from "./order-progress";
import Image from "next/image";
import { adminCatalog } from "@/config/admin/catalog";
export function OrderDrawer({
  id,
  onClose,
  onChanged,
  onPayments,
}: {
  id: string;
  onClose: () => void;
  onChanged: () => void;
  onPayments?: (id: string, principalId?: string) => void;
}) {
  const { client, session } = useAdmin();
  const queries = useQueryClient();
  const [action, setAction] = useState<{ kind: OrderAction; detail: OrderDetail } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const actionId = useId();
  const dismissedAction = useRef<OrderAction | null>(null);
  const showingAction = action !== null;
  const query = useQuery({
    queryKey: ["admin", "order", id],
    queryFn: ({ signal }) => readOrder(client, id, signal),
    gcTime: 0,
    refetchOnMount: "always",
  });
  useEffect(
    () => () => {
      void queries.cancelQueries({ queryKey: ["admin", "order", id] });
      queries.removeQueries({ queryKey: ["admin", "order", id] });
    },
    [id, queries],
  );
  useEffect(() => {
    if (showingAction || !dismissedAction.current) return;
    // The detail drawer and its buttons remount when an action is dismissed.
    const kind = dismissedAction.current;
    dismissedAction.current = null;
    document.getElementById(`${actionId}-${kind}`)?.focus();
  }, [actionId, showingAction]);
  async function begin(kind: OrderAction) {
    setLoading(true);
    setError(null);
    try {
      const detail = await readOrder(client, id);
      queries.setQueryData(["admin", "order", id], detail);
      if (!availableActions(detail).includes(kind)) throw new AdminApiError(409, "ORDER_CONFLICT");
      setAction({ kind, detail });
    } catch (failure) {
      setError(failure);
    } finally {
      setLoading(false);
    }
  }
  const detail = query.data;
  const order = detail?.order;
  const actions = detail ? availableActions(detail) : [];
  const actionButton = (kind: OrderAction) =>
    actions.includes(kind) ? (
      <button
        className={`admin-button${kind === "cancel" || kind === "close-delivery-issue" ? " admin-button--danger" : ""}${kind === "confirm-payment" ? " admin-order-payment-action" : ""}`}
        disabled={loading}
        id={`${actionId}-${kind}`}
        key={kind}
        onClick={() => void begin(kind)}
      >
        {actionLabels[kind]}
      </button>
    ) : null;
  if (action)
    return (
      <OrderActionDialog
        detail={action.detail}
        action={action.kind}
        onClose={() => {
          dismissedAction.current = action.kind;
          setAction(null);
        }}
        onRefresh={() => query.refetch({ throwOnError: true })}
        onDone={() => {
          setAction(null);
          void query.refetch();
          onChanged();
        }}
      />
    );
  return (
    <AdminDialog
      title={order?.orderNumber ?? "Chi tiết đơn"}
      drawer
      onClose={onClose}
      busy={loading}
    >
      {query.isPending ? <p role="status">Đang tải chi tiết…</p> : null}
      {query.error ? <AdminError error={query.error} /> : null}
      {error ? <AdminError error={error} /> : null}
      {detail && order ? (
        <>
          <div className="admin-dialog-body admin-stack">
            <CopyId value={order.id} label="ID đơn hàng" />
            <div className="admin-actions">
              <span className="admin-badge">{statusLabels[order.status]}</span>
              <span className="admin-badge">{paymentLabels[order.paymentStatus]}</span>
              <span className="admin-muted">{moment(order.createdAt)}</span>
            </div>
            <OrderProgress order={order} />
            <section className="admin-detail-section">
              <h3>{order.fulfillmentMethod === "delivery" ? "Giao hàng" : "Lấy tại cửa hàng"}</h3>
              <strong>{order.recipient.name ?? "Thông tin người nhận đã xóa"}</strong>
              {order.recipient.phone ? (
                <a href={`tel:${order.recipient.phone}`}>{order.recipient.phone}</a>
              ) : null}
              {order.recipient.email ? (
                <a href={`mailto:${order.recipient.email}`}>{order.recipient.email}</a>
              ) : null}
              <p>
                {order.address
                  ? [order.address.line1, order.address.wardName].filter(Boolean).join(", ")
                  : order.storeSnapshot
                    ? `${order.storeSnapshot.name} · ${order.storeSnapshot.address}`
                    : "—"}
              </p>
              {order.storeSnapshot ? (
                <p className="admin-muted">
                  {order.storeSnapshot.openingHours}
                  <br />
                  {order.storeSnapshot.pickupGuidance}
                </p>
              ) : null}
              {order.note ? <p>Ghi chú: {order.note}</p> : null}
            </section>
            <section className="admin-detail-section">
              <h3>Món trong đơn</h3>
              {detail.items.map((item) => (
                <div className="admin-line admin-order-item" key={item.sku}>
                  {adminCatalog[item.sku as keyof typeof adminCatalog] ? (
                    <Image
                      src={adminCatalog[item.sku as keyof typeof adminCatalog].image}
                      width={40}
                      height={40}
                      alt=""
                      className="admin-product-image"
                    />
                  ) : null}
                  <span>
                    {item.name}
                    <small className="admin-table-sub">
                      {item.quantity} × {money(item.unitPriceVnd)} · {item.unitLabel}
                    </small>
                  </span>
                  <strong className="admin-money">{money(item.lineTotalVnd)}</strong>
                </div>
              ))}
              <div className="admin-line">
                <span>Tạm tính</span>
                <span>{money(order.subtotalVnd)}</span>
              </div>
              <div className="admin-line">
                <span>Phí giao</span>
                <span>{money(order.shippingFeeVnd)}</span>
              </div>
              <div className="admin-line">
                <strong>Tổng cộng</strong>
                <strong>{money(order.totalVnd)}</strong>
              </div>
            </section>
            {order.bankInstructions ? (
              <section className="admin-detail-section">
                <h3>Chuyển khoản theo đơn</h3>
                <p>
                  {order.bankInstructions.bankName} · {order.bankInstructions.accountNo} ·{" "}
                  {order.bankInstructions.accountName}
                </p>
                <p>Nội dung: {order.bankInstructions.transferContent}</p>
                <p>Mốc nhắc: {moment(order.paymentReminderAt)} · Thủ công, không tự hủy</p>
              </section>
            ) : null}
            {order.deliveryIssue ? (
              <section className="admin-notice admin-stack">
                <p className="admin-text-danger">Lỗi giao: {order.deliveryIssueReason}</p>
                <div className="admin-actions">
                  {actionButton("delivery-issue")}
                  {actionButton("clear-issue")}
                  {actionButton("close-delivery-issue")}
                </div>
              </section>
            ) : null}
            <section className="admin-detail-section">
              <h3>Thanh toán · {order.paymentMethod === "cod" ? "COD" : "Chuyển khoản"}</h3>
              <div className="admin-line">
                <span>{paymentLabels[order.paymentStatus]}</span>
                <strong className="admin-money">{money(order.totalVnd)}</strong>
              </div>
              {actionButton("confirm-payment")}
            </section>
            {order.cancelRequestedAt ? (
              <p className="admin-notice">
                Khách xin hủy lúc {moment(order.cancelRequestedAt)}:{" "}
                {order.cancelRequestNote ?? "Không ghi chú"}
              </p>
            ) : null}
            {order.cancelReason ? (
              <p className="admin-notice">
                {order.cancelKind === "delivery_failed"
                  ? "Đóng giao thất bại"
                  : "Hủy trước bàn giao"}
                : {order.cancelReason}
              </p>
            ) : null}
            {detail.principalPayment ? (
              <section className="admin-detail-section">
                <h3>Khoản chính</h3>
                <p>
                  {money(detail.principalPayment.amountVnd)} ·{" "}
                  {detail.principalPayment.method === "cash" ? "Tiền mặt" : "Chuyển khoản"} ·{" "}
                  {detail.principalPayment.status === "refunded" ? "Đã hoàn" : "Đã thu"}
                </p>
                <small className="admin-muted">
                  {detail.principalPayment.id} · {moment(detail.principalPayment.confirmedAt)}
                </small>
                {session?.user.role === "owner" && onPayments ? (
                  <button
                    className="admin-button"
                    onClick={() => onPayments(id, detail.principalPayment!.id)}
                  >
                    Xem bằng chứng khoản chính
                  </button>
                ) : null}
              </section>
            ) : null}
            {session?.user.role === "owner" && onPayments ? (
              <button className="admin-button" onClick={() => onPayments(id)}>
                Xem khoản thu / đối soát / hoàn tiền
                {detail.extraPayments?.length ? ` (${detail.extraPayments.length} khoản phụ)` : ""}
              </button>
            ) : null}
            <section className="admin-detail-section">
              <h3>Link đơn hàng</h3>
              {order.recipient.email ? (
                <p>
                  Phiên bản {order.linkVersion} · Hạn {moment(order.linkExpiresAt)}
                </p>
              ) : (
                <p>Link đã thu hồi khi xử lý thông tin người nhận.</p>
              )}
              {actionButton("resend-link")}
            </section>
            <section className="admin-detail-section">
              <h3>Lịch sử</h3>
              <ol className="admin-timeline">
                {detail.timeline.map((event) => (
                  <li key={event.id}>
                    <time className="admin-muted">{moment(event.createdAt)}</time>
                    <strong>{event.label}</strong>
                    {event.note ? <p>{event.note}</p> : null}
                    <small className="admin-muted">{event.actor}</small>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <footer className="admin-dialog-footer">
            {(
              [
                "cancel",
                "prepare",
                "ship",
                "ready-for-pickup",
                "hand-over",
                "deliver",
              ] as OrderAction[]
            ).map(actionButton)}
            {!order.deliveryIssue ? actionButton("delivery-issue") : null}
          </footer>
        </>
      ) : null}
    </AdminDialog>
  );
}
