"use client";
import { useState } from "react";
import { AdminDialog } from "@/components/admin/ui/dialog";
import { OperationForm } from "@/features/admin/operations/components/operation-form";
import { integer, money, moment, statusLabels } from "../utils";
import type { OrderDetail } from "../types";
export type OrderAction =
  | "prepare"
  | "ship"
  | "ready-for-pickup"
  | "hand-over"
  | "deliver"
  | "delivery-issue"
  | "clear-issue"
  | "close-delivery-issue"
  | "cancel"
  | "confirm-payment"
  | "resend-link";
export const actionLabels: Record<OrderAction, string> = {
  prepare: "Bắt đầu chuẩn bị",
  ship: "Bắt đầu giao hàng",
  "ready-for-pickup": "Sẵn sàng lấy",
  "hand-over": "Bàn giao tại shop",
  deliver: "Giao thành công",
  "delivery-issue": "Báo / sửa lỗi giao",
  "clear-issue": "Gỡ cờ lỗi giao",
  "close-delivery-issue": "Đóng giao thất bại",
  cancel: "Hủy trước bàn giao",
  "confirm-payment": "Xác nhận đã nhận tiền",
  "resend-link": "Gửi lại / đổi link",
};
const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
export function OrderActionDialog({
  detail,
  action,
  onClose,
  onRefresh,
  onDone,
}: {
  detail: OrderDetail;
  action: OrderAction;
  onClose: () => void;
  onRefresh: () => Promise<unknown>;
  onDone: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [openedAt] = useState(() => Date.now());
  const { order, items } = detail;
  const bank = action === "confirm-payment" && order.paymentMethod === "bank_transfer";
  const cash =
    (action === "hand-over" && order.paymentMethod === "cod" && order.paymentStatus === "unpaid") ||
    (action === "confirm-payment" && !bank);
  const close = action === "close-delivery-issue",
    resend = action === "resend-link";
  const reason = ["cancel", "delivery-issue", "close-delivery-issue"].includes(action);
  function build(form: FormData) {
    let body: Record<string, unknown> = { expectedStatus: order.status };
    if (resend) body = { rotate: form.get("rotate") === "true" };
    else if (action === "confirm-payment")
      body = {
        ...body,
        method: bank ? "bank" : "cash",
        amountVnd: integer(form.get("amount"), 1),
        reference: bank ? str(form, "reference") : null,
        bankReceipt: bank
          ? {
              bankCode: str(form, "bankCode"),
              accountNo: str(form, "accountNo"),
              transferContent: str(form, "transferContent"),
              transactionAt: new Date(`${str(form, "transactionAt")}+07:00`).toISOString(),
            }
          : null,
        note: str(form, "note") || null,
      };
    else if (action === "delivery-issue" || action === "clear-issue")
      body = {
        ...body,
        clear: action === "clear-issue",
        reason: reason ? str(form, "reason") : null,
      };
    else if (close)
      body = {
        ...body,
        goodsResolved: form.get("goodsResolved") === "on",
        reason: str(form, "reason"),
        restockItems: items.map((item) => {
          const quantity = integer(form.get(`qty-${item.sku}`));
          const note = str(form, `note-${item.sku}`) || null;
          if (quantity > item.quantity || (quantity < item.quantity && !note))
            throw new Error(
              `Kiểm lượng còn bán được và giải thích phần không nhập lại của ${item.name}.`,
            );
          return { sku: item.sku, quantity, note };
        }),
      };
    else if (action === "cancel") body = { ...body, reason: str(form, "reason") };
    else
      body = {
        ...body,
        note: str(form, "note") || null,
        ...(cash ? { cashCollectedVnd: integer(form.get("amount"), 1) } : {}),
      };
    return {
      path: `/orders/${order.id}/${action === "clear-issue" ? "delivery-issue" : action}`,
      body,
    };
  }
  return (
    <AdminDialog
      title={actionLabels[action]}
      description={`${order.orderNumber} · ${statusLabels[order.status]}`}
      onClose={onClose}
      busy={busy}
      drawer={bank || close}
    >
      <OperationForm
        build={build}
        onBusy={setBusy}
        onRefresh={onRefresh}
        onDone={onDone}
        label={resend ? "Xếp email gửi link" : "Xác nhận"}
        danger={action === "cancel" || close}
      >
        <div className="admin-summary">
          <strong>{order.recipient.name}</strong>
          <span>{order.recipient.phone}</span>
          <strong>{money(order.totalVnd)}</strong>
        </div>
        {resend ? (
          <>
            <p>Gửi đến email đã lưu: {order.recipient.email}</p>
            <p className="admin-muted">
              Phiên bản {order.linkVersion} · Hạn {moment(order.linkExpiresAt)}
            </p>
            <label className="admin-check">
              <input
                type="radio"
                name="rotate"
                value="false"
                defaultChecked={Date.parse(order.linkExpiresAt) > openedAt}
                disabled={Date.parse(order.linkExpiresAt) <= openedAt}
              />
              Gửi lại, giữ nguyên phiên bản và hạn
            </label>
            <label className="admin-check">
              <input
                type="radio"
                name="rotate"
                value="true"
                defaultChecked={Date.parse(order.linkExpiresAt) <= openedAt}
              />
              Đổi link và gửi; link cũ mất hiệu lực
            </label>
            <label className="admin-check">
              <input type="checkbox" required />
              Đã đối chiếu tên và số điện thoại
            </label>
          </>
        ) : null}
        {bank ? (
          <>
            <div className="admin-notice">
              Tài khoản của đơn: {order.bankInstructions?.bankCode} ·{" "}
              {order.bankInstructions?.accountNo} · {order.bankInstructions?.accountName}
              <br />
              Nội dung cần khớp: {order.orderNumber}
              <br />
              Thủ công: quá mốc chỉ nhắc, không tự hủy.
            </div>
            <label className="admin-field">
              Mã giao dịch thật
              <input name="reference" required maxLength={200} />
            </label>
            <div className="admin-field-grid">
              <label className="admin-field">
                Mã ngân hàng nhận
                <input name="bankCode" required />
              </label>
              <label className="admin-field">
                Tài khoản nhận
                <input name="accountNo" required inputMode="numeric" />
              </label>
            </div>
            <label className="admin-field">
              Nội dung giao dịch thật
              <input name="transferContent" required />
            </label>
            <label className="admin-field">
              Thời điểm giao dịch (giờ Việt Nam)
              <input name="transactionAt" type="datetime-local" step="1" required />
            </label>
          </>
        ) : null}
        {cash || bank ? (
          <>
            <label className="admin-field">
              Số tiền đã nhận (đ) · cần đủ {money(order.totalVnd)}
              <input name="amount" inputMode="numeric" pattern="[0-9]+" required />
            </label>
            <label className="admin-check">
              <input type="checkbox" required />
              Đã nhận đủ tiền và đối chiếu giao dịch thật
            </label>
          </>
        ) : null}
        {action === "hand-over" ? (
          <label className="admin-check">
            <input type="checkbox" required />
            Đã đối chiếu người nhận và bàn giao hàng
          </label>
        ) : null}
        {action === "deliver" ? (
          <p className="admin-notice">Giao xong không tự đánh dấu đã thu tiền.</p>
        ) : null}
        {action === "cancel" ? (
          <p className="admin-notice">
            Trả toàn bộ hàng một lần.{" "}
            {order.paymentStatus === "paid"
              ? `Đơn chuyển sang chờ hoàn đủ ${money(order.totalVnd)}, gồm phí giao.`
              : "Không phát sinh hoàn tiền khi chưa thu."}
          </p>
        ) : null}
        {action === "delivery-issue" || action === "clear-issue" ? (
          <p className="admin-notice">Chỉ ghi / gỡ cờ; chưa trả tồn hoặc hoàn tiền.</p>
        ) : null}
        {reason ? (
          <label className="admin-field">
            Lý do bắt buộc
            <textarea
              name="reason"
              required
              maxLength={1000}
              defaultValue={action === "delivery-issue" ? (order.deliveryIssueReason ?? "") : ""}
            />
          </label>
        ) : !resend && action !== "clear-issue" ? (
          <label className="admin-field">
            Ghi chú (tùy chọn)
            <textarea name="note" maxLength={1000} />
          </label>
        ) : null}
        {close ? (
          <>
            <p className="admin-notice">
              Chỉ nhập lại lượng còn bán được. Hàng hư / thất lạc ghi 0 và lý do. Đã thu tiền thì
              hoàn toàn bộ khoản chính, kể cả phí giao.
            </p>
            {items.map((item) => (
              <section className="admin-restock-row" key={item.sku}>
                <strong>
                  {item.name} · đã mua {item.quantity}
                </strong>
                <label className="admin-field">
                  Số lượng còn bán được
                  <input
                    name={`qty-${item.sku}`}
                    type="number"
                    min="0"
                    max={item.quantity}
                    step="1"
                    defaultValue="0"
                    required
                  />
                </label>
                <label className="admin-field">
                  Giải thích khi trả ít hơn số đã mua
                  <input name={`note-${item.sku}`} maxLength={1000} />
                </label>
              </section>
            ))}
            <label className="admin-check">
              <input type="checkbox" name="goodsResolved" required />
              Đã kiểm hàng / xác minh hư hoặc thất lạc
            </label>
          </>
        ) : null}
      </OperationForm>
    </AdminDialog>
  );
}
