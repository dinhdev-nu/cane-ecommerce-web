"use client";
import { useState, type RefObject } from "react";
import Image from "next/image";
import { adminProduct } from "@/config/admin/catalog";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminDialog } from "@/components/admin/ui/dialog";
import { AdminError } from "@/components/admin/ui/notice";
import { AdminApiError } from "@/services/http/admin/client";
import { integer } from "@/features/admin/orders/utils";
import type { AdminSku } from "../types";
import { useAdminNavigationLock } from "@/providers/admin/navigation-provider";
import { useAdminFeedback } from "@/providers/admin/feedback-provider";
export function PriceEditor({
  sku,
  onClose,
  onSaved,
  onReload,
  onStock,
  onLedger,
  returnFocusRef,
}: {
  sku: AdminSku;
  onClose: () => void;
  onSaved: () => void;
  onReload: () => Promise<unknown>;
  onStock: () => void;
  onLedger: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}) {
  const { client } = useAdmin();
  const [pending, setPending] = useState(false);
  const [unknown, setUnknown] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [dirty, setDirty] = useState(false);
  useAdminNavigationLock(dirty || pending || unknown);
  const notify = useAdminFeedback();
  return (
    <AdminDialog
      title="Giá & trạng thái bán"
      drawer
      onClose={onClose}
      busy={pending || unknown}
      returnFocusRef={returnFocusRef}
    >
      <form
        data-admin-write
        onChange={() => setDirty(true)}
        className="admin-dialog-form"
        onSubmit={async (event) => {
          event.preventDefault();
          if (pending || unknown) return;
          const form = new FormData(event.currentTarget);
          setError(null);
          try {
            const priceVnd = integer(form.get("price"), 1);
            setPending(true);
            await client.request(`/skus/${encodeURIComponent(sku.sku)}`, {
              method: "PATCH",
              body: { priceVnd, isActive: form.get("isActive") === "on" },
            });
            notify(
              "Đã lưu giá và trạng thái bán. Đang đọc lại hiện trạng; đơn cũ giữ giá đã chốt.",
            );
            onSaved();
          } catch (failure) {
            setError(failure);
            if (failure instanceof AdminApiError && failure.code === "RESULT_UNKNOWN")
              setUnknown(true);
          } finally {
            setPending(false);
          }
        }}
      >
        <div className="admin-dialog-body admin-stack">
          <fieldset className="admin-form-fields" disabled={pending || unknown}>
            <div className="admin-summary">
              <Image
                src={adminProduct(sku.sku).image}
                width={64}
                height={64}
                alt=""
                className="admin-product-image"
              />
              <strong>{sku.name}</strong>
              <span>
                {sku.sku} · {sku.unitLabel}
              </span>
            </div>
            <label className="admin-field">
              Giá bán (đ)
              <input
                name="price"
                defaultValue={sku.priceVnd}
                inputMode="numeric"
                pattern="[0-9]+"
                required
              />
            </label>
            <label className="admin-check">
              <input type="checkbox" name="isActive" defaultChecked={sku.isActive} />
              Đang bán
            </label>
            <div className="admin-summary">
              <span>
                Còn bán được <strong>{sku.stockQty}</strong>
              </span>
              <span>
                Phạm vi giao{" "}
                <strong>
                  {sku.deliveryScope === "near"
                    ? "Ly · vùng được đánh dấu"
                    : "Phường / xã được hỗ trợ"}
                </strong>
              </span>
            </div>
            <button type="button" className="admin-button" disabled={dirty} onClick={onStock}>
              Nhập / điều chỉnh kho
            </button>
            <button type="button" className="admin-text-button" disabled={dirty} onClick={onLedger}>
              Xem lịch sử biến động
            </button>
            <p className="admin-notice">
              Giá mới áp dụng cho đơn đặt sau khi lưu. Đơn cũ giữ giá đã chốt.
            </p>
          </fieldset>
          {error ? <AdminError error={error} /> : null}
          {unknown ? (
            <p className="admin-notice">
              Kết quả chưa rõ. Đọc lại giá và trạng thái trước khi tiếp tục lưu.
            </p>
          ) : null}
        </div>
        <footer className="admin-dialog-footer">
          {unknown ? (
            <button
              type="button"
              className="admin-button"
              disabled={pending}
              onClick={() => void onReload().then(onClose).catch(setError)}
            >
              Đọc lại dữ liệu hiện tại
            </button>
          ) : (
            <button className="admin-button admin-button--primary" disabled={pending}>
              {pending ? "Đang lưu…" : "Lưu thay đổi"}
            </button>
          )}
        </footer>
      </form>
    </AdminDialog>
  );
}
