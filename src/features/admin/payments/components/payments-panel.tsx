"use client";
import { AdminTableRegion } from "@/components/admin/ui/table-region";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminDialog } from "@/components/admin/ui/dialog";
import { AdminError } from "@/components/admin/ui/notice";
import { AdminPagination } from "@/components/admin/ui/pagination";
import { readOrder } from "@/features/admin/orders/api";
import { AdminApiError } from "@/services/http/admin/client";
import { money, moment } from "@/features/admin/orders/utils";
import type { Payment } from "@/features/admin/orders/types";
import { readPaymentFresh, readPayments } from "../api";
import { PaymentAction } from "./payment-action";
export function PaymentsPanel({
  initialOrderId,
  principalId,
  onClose,
  onChanged,
}: {
  initialOrderId?: string;
  principalId?: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const { client } = useAdmin();
  const [filters, setFilters] = useState({
    orderId: initialOrderId ?? "",
    needsReview: "",
    page: 1,
  });
  const [selected, setSelected] = useState<Payment | null>(null);
  const [canRefund, setCanRefund] = useState(false);
  const [action, setAction] = useState<{
    kind: "intake" | "resolve" | "refund";
    payment?: Payment;
  } | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const query = useQuery({
    queryKey: ["admin", "payments", filters],
    queryFn: ({ signal }) => readPayments(client, filters, signal),
    gcTime: 0,
  });
  const principal = useQuery({
    queryKey: ["admin", "principal-receipt", initialOrderId, principalId],
    queryFn: ({ signal }) => readPaymentFresh(client, principalId!, signal, initialOrderId),
    enabled: !!principalId && !!initialOrderId,
    gcTime: 0,
  });
  async function fresh(id: string) {
    const payment = await readPaymentFresh(client, id, undefined, filters.orderId || undefined);
    let refund = payment.status === "succeeded" && !payment.appliedToOrder;
    if (payment.status === "succeeded" && payment.appliedToOrder && payment.orderId) {
      const detail = await readOrder(client, payment.orderId);
      refund = detail.permissions.canRefund && detail.principalPayment?.id === payment.id;
    }
    return { payment, canRefund: refund };
  }
  async function open(id: string) {
    setBusy(true);
    setError(null);
    try {
      const snapshot = await fresh(id);
      setSelected(snapshot.payment);
      setCanRefund(snapshot.canRefund);
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }
  async function begin(kind: "resolve" | "refund") {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      const { payment, canRefund } = await fresh(selected.id);
      setSelected(payment);
      setCanRefund(canRefund);
      if (kind === "refund" ? !canRefund : payment.status !== "succeeded" || payment.appliedToOrder)
        throw new AdminApiError(409, "PAYMENT_CONFLICT");
      setSelected(null);
      setAction({ kind, payment });
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header className="admin-toolbar">
        <h1>Đối soát khoản thu</h1>
        <div className="admin-actions">
          <button className="admin-button" onClick={onClose}>
            ‹ Đơn hàng
          </button>
          <button
            className="admin-button admin-button--primary"
            onClick={() => setAction({ kind: "intake" })}
          >
            Ghi khoản thu
          </button>
          <button className="admin-button" onClick={() => void query.refetch()}>
            Làm mới
          </button>
        </div>
      </header>
      <form
        className="admin-ledger-filters"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setFilters({
            orderId: String(form.get("orderId") ?? "").trim(),
            needsReview: String(form.get("needsReview") ?? ""),
            page: 1,
          });
        }}
      >
        <label className="admin-field">
          Đối soát
          <select name="needsReview">
            <option value="">Tất cả khoản thu</option>
            <option value="true">Cần rà soát</option>
            <option value="false">Đã đối soát</option>
          </select>
        </label>
        <label className="admin-field">
          Đơn liên quan (UUID)
          <input name="orderId" defaultValue={initialOrderId} />
        </label>
        <button className="admin-button">Áp dụng</button>
      </form>
      {query.isPending ? <p role="status">Đang tải khoản thu…</p> : null}
      {query.error || error ? <AdminError error={query.error ?? error} /> : null}
      {principalId ? (
        <section className="admin-notice admin-stack">
          <strong>Bằng chứng khoản chính</strong>
          {principal.isPending ? (
            <p role="status">Đang tìm khoản chính qua các trang của đơn…</p>
          ) : null}
          {principal.error ? (
            <>
              <AdminError error={principal.error} />
              <button className="admin-button" onClick={() => void principal.refetch()}>
                Thử lại khoản chính
              </button>
            </>
          ) : null}
          {principal.data ? (
            <>
              <p>
                {principal.data.id} · {money(principal.data.amountVnd)}
              </p>
              <button
                className="admin-button"
                disabled={busy}
                onClick={() => void open(principal.data!.id)}
              >
                Mở bằng chứng khoản chính
              </button>
            </>
          ) : null}
        </section>
      ) : null}
      <AdminTableRegion label="Danh sách khoản thu">
        <table className="admin-table admin-payments-table">
          <thead>
            <tr>
              <th>Khoản thu / ghi nhận lúc</th>
              <th>Phương thức / trạng thái</th>
              <th>Thực nhận</th>
              <th>Liên kết đơn</th>
              <th>Phân loại / đối soát</th>
              <th>Chi tiết</th>
            </tr>
          </thead>
          <tbody>
            {query.data?.items.map((payment) => (
              <tr key={payment.id}>
                <td>
                  <span className="admin-break">{payment.id}</span>
                  <small className="admin-table-sub">{moment(payment.confirmedAt)}</small>
                </td>
                <td>
                  {payment.method === "cash" ? "Tiền mặt" : "Chuyển khoản"}
                  <small className="admin-table-sub">
                    {payment.status === "refunded" ? "Đã hoàn" : "Đã ghi nhận"}
                  </small>
                </td>
                <td>
                  <strong>{money(payment.amountVnd)}</strong>
                </td>
                <td>
                  <span className="admin-break">{payment.orderId ?? "Chưa rõ đơn"}</span>
                  <small className="admin-table-sub">
                    {payment.orderLinkVerified ? "Đã xác minh" : "Chưa xác minh"}
                  </small>
                </td>
                <td>
                  {payment.appliedToOrder ? "Khoản chính" : "Khoản phụ"}
                  <small className="admin-table-sub">
                    {payment.needsReview ? "Cần rà soát" : "Đã đối soát"}
                  </small>
                </td>
                <td>
                  <button
                    className="admin-button admin-button--compact"
                    disabled={busy}
                    onClick={() => void open(payment.id)}
                  >
                    Xem
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminTableRegion>
      {query.data?.total === 0 ? (
        <p className="admin-empty">Chưa có khoản thu khớp bộ lọc.</p>
      ) : null}
      {query.data ? (
        <AdminPagination
          {...query.data}
          onChange={(page) => setFilters((value) => ({ ...value, page }))}
        />
      ) : null}
      {selected ? (
        <AdminDialog
          title="Chi tiết khoản thu"
          drawer
          onClose={() => setSelected(null)}
          busy={busy}
        >
          <div className="admin-dialog-body admin-stack">
            <div className="admin-summary">
              <strong>{money(selected.amountVnd)}</strong>
              <span>
                {selected.appliedToOrder ? "Khoản chính" : "Khoản phụ"} ·{" "}
                {selected.needsReview ? "Cần rà soát" : "Đã đối soát"}
              </span>
            </div>
            <p className="admin-break">{selected.id}</p>
            <p>
              {selected.method === "cash" ? "Tiền mặt" : "Chuyển khoản"} ·{" "}
              {selected.status === "refunded" ? "Đã hoàn" : "Đã ghi nhận"}
            </p>
            <p className="admin-break">
              Đơn: {selected.orderId ?? "Chưa rõ đơn"} ·{" "}
              {selected.orderLinkVerified ? "Đã xác minh" : "Chưa xác minh liên kết"}
            </p>
            {selected.bankReceipt ? (
              <section className="admin-detail-section">
                <p>
                  {selected.bankReceipt.bankCode} · {selected.bankReceipt.accountNo}
                </p>
                <p>Mã giao dịch: {selected.reference}</p>
                <p>Nội dung: {selected.bankReceipt.transferContent}</p>
                <p>Giao dịch lúc: {moment(selected.bankReceipt.transactionAt)}</p>
              </section>
            ) : null}
            <p>
              Người ghi: {selected.confirmedBy} · {moment(selected.confirmedAt)}
            </p>
            {selected.note ? <p>{selected.note}</p> : null}
            {selected.reviewedAt ? (
              <p>
                Đối soát: {selected.reviewedBy} · {moment(selected.reviewedAt)}
              </p>
            ) : null}
            {selected.refundedAt ? (
              <p>
                Chứng từ hoàn: {selected.refundReference} · {moment(selected.refundedAt)}
              </p>
            ) : null}
            {error ? <AdminError error={error} /> : null}
          </div>
          <footer className="admin-dialog-footer">
            {!selected.appliedToOrder && selected.status === "succeeded" ? (
              <button
                className="admin-button"
                disabled={busy}
                onClick={() => void begin("resolve")}
              >
                Đối soát
              </button>
            ) : null}
            {canRefund ? (
              <button
                className="admin-button admin-button--danger"
                disabled={busy}
                onClick={() => void begin("refund")}
              >
                Xác nhận đã hoàn đủ
              </button>
            ) : null}
          </footer>
        </AdminDialog>
      ) : null}
      {action ? (
        <PaymentAction
          kind={action.kind}
          payment={action.payment}
          onClose={() => setAction(null)}
          onRefresh={() => query.refetch({ throwOnError: true })}
          onDone={() => {
            setAction(null);
            void query.refetch();
            onChanged();
          }}
        />
      ) : null}
    </>
  );
}
