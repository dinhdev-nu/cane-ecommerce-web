"use client";
import { AdminTableRegion } from "@/components/admin/ui/table-region";

import { useRef, useState } from "react";
import Image from "next/image";
import { adminProduct } from "@/config/admin/catalog";
import { readSettings } from "@/features/admin/settings/api";
import { useQuery } from "@tanstack/react-query";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminIcon } from "@/components/admin/ui/icon";
import { AdminError } from "@/components/admin/ui/notice";
import { AdminPagination } from "@/components/admin/ui/pagination";
import { money, moment } from "@/features/admin/orders/utils";
import { readMovements, readSkus } from "../api";
import type { AdminSku } from "../types";
import { StockAdjustment } from "./stock-adjustment";
import { PriceEditor } from "./price-editor";
import { CopyId } from "@/components/admin/ui/copy-id";
import { OrderDrawer } from "@/features/admin/orders/components/order-drawer";
const movementLabels: Record<string, string> = {
  order: "Đặt đơn",
  cancel: "Hủy trước bàn giao",
  delivery_return: "Trả sau giao thất bại",
  restock: "Nhập thêm",
  adjust: "Điều chỉnh",
};
export function CatalogScreen() {
  const { client, session } = useAdmin();
  const owner = session?.user.role === "owner";
  const [tab, setTab] = useState("stock");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ sku: "", orderId: "", reason: "", page: 1 });
  const [adjust, setAdjust] = useState<{ sku?: string; skus: AdminSku[] } | null>(null);
  const [price, setPrice] = useState<AdminSku | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const dialogTrigger = useRef<HTMLElement | null>(null);
  const stock = useQuery({
    queryKey: ["admin", "skus"],
    queryFn: ({ signal }) => readSkus(client, signal),
  });
  const settings = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: ({ signal }) => readSettings(client, signal),
    enabled: owner,
  });
  const ledger = useQuery({
    queryKey: ["admin", "stock-movements", filters],
    queryFn: ({ signal }) => readMovements(client, filters, signal),
    enabled: tab === "ledger",
  });
  async function begin(kind: "price" | "stock", sku?: string) {
    const active = document.activeElement;
    // Disabled loading controls lose focus before the async read opens the dialog.
    // Keep the original trigger when switching from the price dialog to stock.
    if (active instanceof HTMLElement && !active.closest("dialog")) dialogTrigger.current = active;
    setLoading(true);
    setError(null);
    try {
      const result = await stock.refetch({ throwOnError: true });
      const items = result.data?.items;
      if (!items) throw new Error("Chưa tải được dữ liệu kho. Hãy thử lại.");
      if (kind === "price") setPrice(items.find((item) => item.sku === sku) ?? null);
      // The open form owns this baseline; background reads must not rewrite its intent.
      else setAdjust({ sku, skus: items.map((item) => ({ ...item })) });
    } catch (failure) {
      setError(failure);
    } finally {
      setLoading(false);
    }
  }
  const changed = () => {
    setPrice(null);
    setAdjust(null);
    void stock.refetch();
    if (tab === "ledger") void ledger.refetch();
  };
  const rows =
    stock.data?.items.filter((item) =>
      `${item.name} ${item.sku}`.toLocaleLowerCase("vi").includes(search.toLocaleLowerCase("vi")),
    ) ?? [];
  return (
    <>
      <header className="admin-toolbar">
        <div>
          <h1>Kho & giá</h1>
          <p className="admin-muted">Số còn bán được</p>
        </div>
        <div className="admin-actions admin-stock-tools">
          <label className="admin-search">
            <AdminIcon name="search" />
            <input
              type="search"
              placeholder="Tìm tên hoặc SKU"
              aria-label="Tìm sản phẩm"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          {owner ? (
            <button
              className="admin-button admin-button--primary"
              disabled={loading || !stock.data}
              onClick={() => void begin("stock")}
            >
              Nhập / điều chỉnh
            </button>
          ) : (
            <span className="admin-badge">Chỉ đọc · Nhân viên</span>
          )}
          <button
            className="admin-button"
            onClick={() => {
              void stock.refetch();
              if (tab === "ledger") void ledger.refetch();
            }}
          >
            Làm mới
          </button>
        </div>
      </header>
      <nav className="admin-segmented admin-stock-tabs" aria-label="Kho & giá">
        <button aria-current={tab === "stock" ? "page" : undefined} onClick={() => setTab("stock")}>
          Tồn kho · {stock.data?.items.length ?? "…"}
        </button>
        <button
          aria-current={tab === "ledger" ? "page" : undefined}
          onClick={() => setTab("ledger")}
        >
          Lịch sử biến động
        </button>
      </nav>
      {stock.error || error ? <AdminError error={stock.error ?? error} /> : null}
      {stock.isPending ? (
        <p className="admin-empty" role="status">
          Đang đọc tồn kho…
        </p>
      ) : null}
      {tab === "stock" ? (
        <>
          <AdminTableRegion label="Bảng tồn kho">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Giá bán</th>
                  <th>Còn bán được</th>
                  <th>Phạm vi giao</th>
                  <th>Trạng thái bán</th>
                  {owner ? <th>Thao tác</th> : null}
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item.sku}>
                    <td>
                      <div className="admin-product-label">
                        <Image
                          src={adminProduct(item.sku).image}
                          width={48}
                          height={48}
                          alt=""
                          className="admin-product-image"
                        />
                        <strong>{item.name}</strong>
                      </div>
                      <small className="admin-table-sub">
                        {item.sku} · {item.unitLabel}
                      </small>
                    </td>
                    <td>{money(item.priceVnd)}</td>
                    <td>
                      <strong>{item.stockQty}</strong>
                      {item.stockQty > 0 &&
                      settings.data &&
                      item.stockQty < settings.data.values.low_stock_threshold ? (
                        <span className="admin-badge">Sắp hết</span>
                      ) : null}
                      {item.stockQty === 0 ? (
                        <span className="admin-badge admin-badge-danger">Hết hàng</span>
                      ) : null}
                    </td>
                    <td>{item.deliveryScope === "near" ? "Ly · vùng cho phép" : "Vùng hỗ trợ"}</td>
                    <td>{item.isActive ? "Đang bán" : "Tạm ngưng"}</td>
                    {owner ? (
                      <td>
                        <button
                          className="admin-button admin-button--compact"
                          disabled={loading}
                          onClick={() => void begin("price", item.sku)}
                        >
                          Giá / bán
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminTableRegion>
          <div className="admin-pagination">
            <span className="admin-muted">Hiển thị {rows.length} sản phẩm</span>
            <span className="admin-muted">Đơn đã đặt đã trừ khỏi số còn bán được.</span>
          </div>
        </>
      ) : (
        <>
          <form
            className="admin-ledger-filters"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              setFilters({
                sku: String(form.get("sku") ?? ""),
                orderId: String(form.get("orderId") ?? "").trim(),
                reason: String(form.get("reason") ?? ""),
                page: 1,
              });
            }}
          >
            <label className="admin-field">
              Sản phẩm
              <select key={filters.sku} name="sku" defaultValue={filters.sku}>
                <option value="">Tất cả</option>
                {stock.data?.items.map((item) => (
                  <option value={item.sku} key={item.sku}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              Loại biến động
              <select name="reason">
                <option value="">Tất cả</option>
                {Object.entries(movementLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              Đơn liên quan (UUID)
              <input name="orderId" />
            </label>
            <button className="admin-button">Áp dụng</button>
          </form>
          {ledger.error ? <AdminError error={ledger.error} /> : null}
          {ledger.isPending ? <p role="status">Đang đọc lịch sử…</p> : null}
          <AdminTableRegion label="Bảng lịch sử biến động">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Thời điểm</th>
                  <th>Sản phẩm</th>
                  <th>Biến động</th>
                  <th>Loại</th>
                  <th>Đơn liên quan</th>
                  <th>Người thực hiện</th>
                  <th>Lý do</th>
                </tr>
              </thead>
              <tbody>
                {ledger.data?.items.map((item) => (
                  <tr key={item.id}>
                    <td>{moment(item.createdAt)}</td>
                    <td>
                      {stock.data?.items.find((sku) => sku.sku === item.sku)?.name ?? item.sku}
                    </td>
                    <td className={item.delta < 0 ? "admin-text-danger" : ""}>
                      {item.delta > 0 ? "+" : ""}
                      {item.delta}
                    </td>
                    <td>{movementLabels[item.reason]}</td>
                    <td>
                      {item.orderId ? (
                        <button
                          className="admin-text-button admin-break"
                          onClick={() => setOrderId(item.orderId)}
                        >
                          {item.orderId}
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      {item.actor === "system" ? (
                        "Hệ thống"
                      ) : (
                        <CopyId value={item.actor} label="ID người thực hiện" />
                      )}
                    </td>
                    <td className="admin-ledger-note">
                      <details>
                        <summary>Xem lý do / sự kiện</summary>
                        <p>{item.note ?? "Không ghi chú"}</p>
                        <CopyId value={item.eventId} label="ID sự kiện" />
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminTableRegion>
          {ledger.data?.total === 0 ? (
            <p className="admin-empty">Chưa có biến động phù hợp.</p>
          ) : null}
          {ledger.data ? (
            <AdminPagination
              {...ledger.data}
              onChange={(page) => setFilters((value) => ({ ...value, page }))}
            />
          ) : null}
        </>
      )}
      {adjust ? (
        <StockAdjustment
          returnFocusRef={dialogTrigger}
          skus={adjust.skus}
          initial={adjust.sku}
          onClose={() => setAdjust(null)}
          onDone={changed}
          onRefresh={() => stock.refetch({ throwOnError: true })}
        />
      ) : null}
      {price ? (
        <PriceEditor
          returnFocusRef={dialogTrigger}
          sku={price}
          onClose={() => setPrice(null)}
          onSaved={changed}
          onReload={() => stock.refetch({ throwOnError: true })}
          onStock={() => {
            setPrice(null);
            void begin("stock", price.sku);
          }}
          onLedger={() => {
            setFilters((value) => ({ ...value, sku: price.sku, page: 1 }));
            setPrice(null);
            setTab("ledger");
          }}
        />
      ) : null}
      {orderId ? (
        <OrderDrawer
          id={orderId}
          key={orderId}
          onClose={() => setOrderId(null)}
          onChanged={changed}
        />
      ) : null}
    </>
  );
}
