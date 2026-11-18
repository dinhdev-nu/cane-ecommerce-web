"use client";
import { useRef, useState } from "react";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminDialog } from "@/components/admin/ui/dialog";
import { AdminError } from "@/components/admin/ui/notice";
import { OperationForm } from "@/features/admin/operations/components/operation-form";
import { readOrder } from "@/features/admin/orders/api";
import { integer, money, moment, paymentLabels, statusLabels } from "@/features/admin/orders/utils";
import type { OrderDetail, Payment } from "@/features/admin/orders/types";
export function PaymentAction({
  kind,
  payment,
  onClose,
  onDone,
  onRefresh,
}: {
  kind: "intake" | "resolve" | "refund";
  payment?: Payment;
  onClose: () => void;
  onDone: () => void;
  onRefresh: () => Promise<unknown>;
}) {
  const { client } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState(payment?.method ?? "bank");
  const [orderId, setOrderId] = useState(payment?.orderId ?? "");
  const [target, setTarget] = useState<OrderDetail | null>(null);
  const [verified, setVerified] = useState(false);
  const previewVersion = useRef(0);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const bank = method === "bank";
  async function inspect() {
    const version = ++previewVersion.current;
    setChecking(true);
    setTarget(null);
    setVerified(false);
    setError(null);
    try {
      const detail = await readOrder(client, orderId);
      if (version === previewVersion.current) setTarget(detail);
    } catch (failure) {
      if (version === previewVersion.current) setError(failure);
    } finally {
      if (version === previewVersion.current) setChecking(false);
    }
  }
  const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
  function build(form: FormData) {
    if (kind === "refund")
      return {
        path: `/payments/${payment!.id}/confirm-refund`,
        body: { expectedPaymentStatus: "succeeded", reference: text(form, "reference") },
      };
    if (kind === "resolve") {
      if (orderId && target?.order.id !== orderId)
        throw new Error("Hãy xem và đối chiếu đơn đích trước.");
      return {
        path: `/payments/${payment!.id}/resolve`,
        body: {
          action: text(form, "action"),
          orderId: orderId || null,
          expectedPaymentStatus: "succeeded",
          note: text(form, "note"),
        },
      };
    }
    if (orderId && target?.order.id !== orderId)
      throw new Error("Hãy xem và đối chiếu đơn liên quan trước.");
    return {
      path: "/payments",
      body: {
        orderId: orderId || null,
        method,
        amountVnd: integer(form.get("amount"), 1),
        reference: bank ? text(form, "reference") : null,
        bankReceipt: bank
          ? {
              bankCode: text(form, "bankCode"),
              accountNo: text(form, "accountNo"),
              transferContent: text(form, "transferContent"),
              transactionAt: new Date(`${text(form, "transactionAt")}+07:00`).toISOString(),
            }
          : null,
        note: text(form, "note") || null,
      },
    };
  }
  return (
    <AdminDialog
      drawer={kind !== "refund"}
      title={
        kind === "intake"
          ? "Ghi khoản thu"
          : kind === "resolve"
            ? "Đối soát khoản thu"
            : "Xác nhận đã hoàn tiền"
      }
      onClose={onClose}
      busy={busy || checking}
    >
      <OperationForm
        build={build}
        onBusy={setBusy}
        onDone={onDone}
        onRefresh={onRefresh}
        danger={kind === "refund"}
      >
        {payment ? (
          <section className="admin-summary admin-summary--stacked">
            <strong>
              {money(payment.amountVnd)} · {payment.appliedToOrder ? "Khoản chính" : "Khoản phụ"}
            </strong>
            <small className="admin-break">{payment.id}</small>
            <p>
              {payment.method === "cash" ? "Tiền mặt" : "Chuyển khoản"} ·{" "}
              {payment.status === "refunded" ? "Đã hoàn" : "Đã ghi nhận"}
            </p>
            {payment.bankReceipt ? (
              <p>
                {payment.bankReceipt.bankCode} · {payment.bankReceipt.accountNo}
                <br />
                Mã thu: {payment.reference}
                <br />
                {payment.bankReceipt.transferContent}
                <br />
                {moment(payment.bankReceipt.transactionAt)}
              </p>
            ) : null}
            <p>
              Người ghi: {payment.confirmedBy} · {moment(payment.confirmedAt)}
            </p>
            <p>
              Liên kết {payment.orderLinkVerified ? "đã xác minh" : "chưa xác minh"} ·{" "}
              {payment.needsReview ? "cần rà soát" : "đã đối soát"}
            </p>
            {payment.note ? <p>{payment.note}</p> : null}
            {payment.refundReference ? (
              <p>
                Chứng từ hoàn: {payment.refundReference} · {moment(payment.refundedAt)}
              </p>
            ) : null}
          </section>
        ) : null}
        {kind === "refund" ? (
          <>
            <p className="admin-notice">
              Hoàn tiền bên ngoài trước khi xác nhận. Thao tác ghi nhận toàn bộ{" "}
              {money(payment!.amountVnd)} đã hoàn, không tự chuyển tiền hay nhập lại kho. Khoản
              chính gồm cả phí giao.
            </p>
            <label className="admin-field">
              Tham chiếu / chứng từ hoàn tiền
              <textarea name="reference" required maxLength={200} />
            </label>
            <label className="admin-check">
              <input type="checkbox" required />
              Tôi đã hoàn đủ {money(payment!.amountVnd)}
            </label>
          </>
        ) : (
          <>
            {kind === "intake" ? (
              <label className="admin-field">
                Phương thức
                <select
                  value={method}
                  onChange={(event) => {
                    setMethod(event.target.value as "cash" | "bank");
                    setVerified(false);
                  }}
                >
                  <option value="bank">Chuyển khoản</option>
                  <option value="cash">Tiền mặt</option>
                </select>
              </label>
            ) : null}
            <label className="admin-field">
              Đơn liên quan (UUID){kind === "intake" && bank ? " · tùy chọn" : ""}
              <input
                value={orderId}
                required={kind === "intake" && !bank}
                readOnly={kind === "resolve" && payment?.method === "cash"}
                onChange={(event) => {
                  previewVersion.current++;
                  setChecking(false);
                  setOrderId(event.target.value.trim());
                  setTarget(null);
                  setVerified(false);
                }}
              />
            </label>
            {orderId ? (
              <button
                type="button"
                className="admin-button"
                disabled={checking}
                onClick={() => void inspect()}
              >
                {checking ? "Đang đọc…" : "Xem và đối chiếu đơn"}
              </button>
            ) : null}
            {error ? <AdminError error={error} /> : null}
            {target ? (
              <div className="admin-notice">
                <strong>
                  {target.order.orderNumber} · {target.order.recipient.name}
                </strong>
                <p>
                  {target.order.recipient.phone} · {money(target.order.totalVnd)}
                </p>
                <p>
                  {statusLabels[target.order.status]} · {paymentLabels[target.order.paymentStatus]}
                </p>
                <p>
                  {target.order.paymentMethod === "cod" ? "COD" : "Chuyển khoản"} ·{" "}
                  {target.order.bankInstructions
                    ? `${target.order.bankInstructions.bankCode} · ${target.order.bankInstructions.accountNo}`
                    : "Tài khoản của đơn không hiển thị ở trạng thái này"}
                </p>
              </div>
            ) : null}
            {kind === "resolve" ? (
              <>
                <label className="admin-field">
                  Hành động
                  <select name="action" defaultValue="close_review">
                    <option value="close_review">
                      Chỉ đóng đối soát, không đánh dấu đơn đã trả
                    </option>
                    <option value="apply_to_order">Áp vào đơn đã xác minh</option>
                  </select>
                </label>
                <label className="admin-field">
                  Bằng chứng / lý do xác minh
                  <textarea name="note" required maxLength={1000} />
                </label>
              </>
            ) : (
              <>
                <label className="admin-field">
                  Số tiền thực nhận (đ)
                  <input name="amount" inputMode="numeric" pattern="[0-9]+" required />
                </label>
                {bank ? (
                  <>
                    <div className="admin-field-grid">
                      <label className="admin-field">
                        Mã giao dịch thật
                        <input name="reference" required maxLength={200} />
                      </label>
                      <label className="admin-field">
                        Mã ngân hàng nhận
                        <input name="bankCode" required />
                      </label>
                    </div>
                    <label className="admin-field">
                      Tài khoản nhận
                      <input name="accountNo" required inputMode="numeric" />
                    </label>
                    <label className="admin-field">
                      Nội dung chuyển khoản
                      <textarea name="transferContent" required />
                    </label>
                    <label className="admin-field">
                      Thời điểm giao dịch (giờ Việt Nam)
                      <input name="transactionAt" type="datetime-local" step="1" required />
                    </label>
                  </>
                ) : null}
                <label className="admin-field">
                  Ghi chú / bằng chứng{bank ? " (tùy chọn)" : " bắt buộc"}
                  <textarea name="note" required={!bank} maxLength={1000} />
                </label>
                <p className="admin-notice">
                  Chỉ ghi tiền đã nhận thật; chưa xác nhận đơn đã thanh toán. Cùng khoản tiền phải
                  kiểm lịch sử trước khi tạo thao tác mới.
                </p>
              </>
            )}
            <label className="admin-check">
              <input
                type="checkbox"
                required
                checked={verified}
                disabled={Boolean(orderId) && target?.order.id !== orderId}
                onChange={(event) => setVerified(event.target.checked)}
              />
              Đã kiểm tra và đối chiếu khoản tiền thật
            </label>
          </>
        )}
      </OperationForm>
    </AdminDialog>
  );
}
