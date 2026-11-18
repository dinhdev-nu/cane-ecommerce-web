"use client";
import { useState, type RefObject } from "react";
import { AdminDialog } from "@/components/admin/ui/dialog";
import { OperationForm } from "@/features/admin/operations/components/operation-form";
import { integer } from "@/features/admin/orders/utils";
import type { AdminSku } from "../types";
export function StockAdjustment({
  skus,
  initial,
  onClose,
  onDone,
  onRefresh,
  returnFocusRef,
}: {
  skus: AdminSku[];
  initial?: string;
  onClose: () => void;
  onDone: () => void;
  onRefresh: () => Promise<unknown>;
  returnFocusRef?: RefObject<HTMLElement | null>;
}) {
  const [busy, setBusy] = useState(false);
  const [sku, setSku] = useState(initial ?? skus[0]?.sku ?? "");
  const [mode, setMode] = useState("restock");
  const [value, setValue] = useState("");
  const current = skus.find((item) => item.sku === sku);
  const after =
    current && /^-?\d+$/.test(value)
      ? mode === "set"
        ? Number(value)
        : current.stockQty + Number(value)
      : null;
  return (
    <AdminDialog
      title="Nhập / điều chỉnh kho"
      description="Cập nhật số còn bán được"
      onClose={onClose}
      busy={busy}
      returnFocusRef={returnFocusRef}
    >
      <OperationForm
        onBusy={setBusy}
        onRefresh={onRefresh}
        onDone={onDone}
        label="Ghi nhận điều chỉnh"
        build={(form) => {
          if (after === null || !Number.isInteger(after) || after < 0 || after > 2147483647)
            throw new Error("Số còn bán được sau điều chỉnh phải từ 0 đến 2147483647.");
          return {
            path: "/stock-adjustments",
            body: {
              sku,
              kind: mode === "restock" ? "restock" : "adjust",
              mode: mode === "set" ? "set" : "delta",
              value: integer(
                form.get("value"),
                mode === "delta" ? -2147483648 : mode === "restock" ? 1 : 0,
              ),
              expectedStockQty: mode === "set" ? current!.stockQty : null,
              reason: String(form.get("reason") ?? "").trim(),
            },
          };
        }}
      >
        <nav className="admin-segmented" aria-label="Cách điều chỉnh">
          {[
            ["restock", "Nhập thêm"],
            ["delta", "Chênh lệch ±"],
            ["set", "Đặt số còn bán được"],
          ].map(([key, label]) => (
            <button
              type="button"
              key={key}
              aria-pressed={mode === key}
              onClick={() => {
                setMode(key);
                setValue("");
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        <label className="admin-field">
          Sản phẩm
          <select value={sku} onChange={(event) => setSku(event.target.value)}>
            {skus.map((item) => (
              <option key={item.sku} value={item.sku}>
                {item.name} · {item.unitLabel}
              </option>
            ))}
          </select>
        </label>
        <label className="admin-field">
          {mode === "restock"
            ? "Số lượng nhập thêm"
            : mode === "set"
              ? "Số còn bán được sau kiểm kê"
              : "Chênh lệch có dấu"}
          <input
            name="value"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            inputMode={mode === "delta" ? "text" : "numeric"}
            pattern={mode === "delta" ? "-?[0-9]+" : "[0-9]+"}
            required
          />
        </label>
        <label className="admin-field">
          Lý do bắt buộc
          <textarea name="reason" required maxLength={1000} />
        </label>
        <div className="admin-summary">
          <span>
            Lúc mở form <strong>{current?.stockQty ?? "—"}</strong>
          </span>
          <span>
            Sau điều chỉnh{" "}
            <strong>{after !== null && Number.isSafeInteger(after) ? after : "—"}</strong>
          </span>
        </div>
        <p className="admin-notice">
          Số còn bán được đã trừ hàng dành cho đơn. Hàng giao thất bại phải nhập lại qua thao tác
          đóng đơn. Khi tồn đổi, tải lại và quyết định; không tự gửi lại số dự kiến.
        </p>
      </OperationForm>
    </AdminDialog>
  );
}
