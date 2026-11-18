"use client";
import { useEffect, useState } from "react";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminIcon } from "@/components/admin/ui/icon";
import { AdminDialog } from "@/components/admin/ui/dialog";
import { AdminError } from "@/components/admin/ui/notice";
import { AdminPagination } from "@/components/admin/ui/pagination";
import { PaymentsPanel } from "@/features/admin/payments/components/payments-panel";
import { PreviewQueue } from "../preview-queue";
import { boardStatuses, useOrders } from "../hooks/use-orders";
import type { OrderFilters, OrderStatus } from "../types";
import { moment, statusLabels } from "../utils";
import { OrderCard } from "./order-card";
import { OrderDrawer } from "./order-drawer";
import { OrderTable } from "./order-table";
const views = [
  ["board", "Bảng xử lý"],
  ["awaiting_payment", "Chờ tiền"],
  ["shipping_issue", "Lỗi giao"],
  ["refund_pending", "Chờ hoàn"],
  ["completed", "Hoàn tất"],
  ["cancelled", "Đã hủy"],
] as const;
export function OrdersScreen() {
  const { session } = useAdmin();
  const [filters, setFilters] = useState<OrderFilters>({});
  const [view, setView] = useState("board");
  const [pages, setPages] = useState<Record<string, number>>({});
  const [mobileColumn, setMobileColumn] = useState<string>("confirmed");
  const [filterOpen, setFilterOpen] = useState(false);
  const [failureOpen, setFailureOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [payments, setPayments] = useState<{ orderId?: string; principalId?: string } | null>(null);
  const [queue] = useState(() => new PreviewQueue());
  useEffect(() => () => queue.clear(), [queue]);
  const effectiveFilters =
    view === "shipping_issue"
      ? { ...filters, deliveryIssue: "true" }
      : view === "refund_pending"
        ? { ...filters, paymentStatus: "refund_pending" }
        : filters;
  const queryView =
    view === "shipping_issue" ? "shipping" : view === "refund_pending" ? "filtered" : view;
  const data = useOrders(effectiveFilters, queryView, pages);
  const statuses = view === "board" ? boardStatuses : [queryView];
  const activeFilters = Object.values(filters).filter(Boolean).length;
  const open = (id: string) => {
    queue.prioritizeDrawer(id);
    setSelected(id);
  };
  if (payments)
    return (
      <PaymentsPanel
        initialOrderId={payments.orderId}
        principalId={payments.principalId}
        onClose={() => setPayments(null)}
        onChanged={data.refresh}
      />
    );
  return (
    <>
      <header className="admin-toolbar admin-orders-header">
        <div>
          <h1>Đơn hàng</h1>
          <p className="admin-muted">Các việc cần xử lý</p>
        </div>
        <div className="admin-actions">
          {session?.user.role === "owner" ? (
            <>
              <button
                className="admin-button admin-button--compact"
                onClick={() => setPayments({})}
              >
                <AdminIcon name="review" />
                Đối soát
              </button>
              <button
                className="admin-button admin-button--compact"
                onClick={() => setFailureOpen(true)}
              >
                <AdminIcon name="mail-alert" />
                Lỗi gửi {data.failuresError ? "· chưa tải được" : (data.failures?.total ?? "…")}
              </button>
            </>
          ) : null}
          <button
            className="admin-button admin-button--compact"
            onClick={() => {
              setFilters({
                paymentMethod: "cod",
                paymentStatus: "unpaid",
                fulfillmentMethod: "delivery",
              });
              setView("completed");
              setPages({});
            }}
          >
            COD đã giao chưa thu
          </button>
        </div>
        <div className="admin-orders-tools">
          <form
            className="admin-search"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              setFilters((value) => ({
                ...value,
                search: String(form.get("search") ?? "").trim(),
              }));
              setPages({});
            }}
          >
            <AdminIcon name="search" />
            <input
              aria-label="Tìm mã, tên hoặc điện thoại"
              name="search"
              type="search"
              maxLength={100}
              placeholder="Mã đơn, tên, SĐT"
            />
            <button className="admin-text-button">Tìm</button>
          </form>
          <button className="admin-button" onClick={() => setFilterOpen(true)}>
            <AdminIcon name="filter" />
            Bộ lọc{activeFilters ? ` (${activeFilters})` : ""}
          </button>
          <button className="admin-button" onClick={data.refresh}>
            <AdminIcon name="refresh" />
            Làm mới
          </button>
        </div>
      </header>
      <nav className="admin-segmented admin-order-tabs" aria-label="Nhóm đơn">
        {views.map(([key, label]) => (
          <button
            aria-current={view === key ? "page" : undefined}
            key={key}
            onClick={() => {
              setView(key);
              setFilters((value) => {
                const next = { ...value };
                delete next.status;
                return next;
              });
              setPages({});
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      {activeFilters ? (
        <div className="admin-filter-summary">
          <span>Đang áp dụng bộ lọc{filters.search ? ` · “${filters.search}”` : ""}</span>
          <button
            className="admin-text-button"
            onClick={() => {
              setFilters({});
              setPages({});
            }}
          >
            Xóa bộ lọc
          </button>
        </div>
      ) : null}
      {data.newCount ? (
        <p role="status" className="admin-notice">
          Có {data.newCount} đơn mới kể từ lần xem.{" "}
          <button className="admin-text-button" onClick={data.refresh}>
            Xem lại
          </button>
        </p>
      ) : null}
      {view === "board" ? (
        <nav className="admin-mobile-columns" aria-label="Tiến độ">
          {boardStatuses.map((status, index) => (
            <button
              className="admin-button admin-button--compact"
              aria-pressed={mobileColumn === status}
              key={status}
              onClick={() => setMobileColumn(status)}
            >
              {statusLabels[status]} · {data.queries[index].data?.total ?? "…"}
            </button>
          ))}
        </nav>
      ) : null}
      <div className={view === "board" ? "admin-order-board" : "admin-order-list"}>
        {data.queries.map((query, index) => {
          const status = statuses[index] as OrderStatus;
          return (
            <section
              key={status}
              className={`admin-order-column${view === "board" && mobileColumn !== status ? " admin-column-mobile-hidden" : ""}`}
              aria-label={statusLabels[status] ?? "Kết quả lọc"}
            >
              <h2>
                <span>{statusLabels[status] ?? "Kết quả lọc"}</span>
                <span className="admin-badge">{query.data?.total ?? "…"}</span>
              </h2>
              {query.isPending ? (
                <p className="admin-empty" role="status">
                  Đang tải đơn…
                </p>
              ) : null}
              {query.error ? <AdminError error={query.error} /> : null}
              {view !== "board" ? (
                <OrderTable orders={query.data?.items ?? []} onOpen={open} />
              ) : (
                <div className="admin-order-cards">
                  {query.data?.items.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      queue={queue}
                      onOpen={() => open(order.id)}
                    />
                  ))}
                </div>
              )}
              {query.data?.total === 0 ? <p className="admin-empty">Chưa có đơn phù hợp.</p> : null}
              {query.data ? (
                <AdminPagination
                  {...query.data}
                  onChange={(page) => setPages((value) => ({ ...value, [status]: page }))}
                />
              ) : null}
            </section>
          );
        })}
      </div>
      <div className="admin-poll-status">
        <span>Tự làm mới mỗi 15 giây khi đang xem</span>
        <button
          className="admin-text-button"
          aria-pressed={data.sound}
          onClick={() => void data.toggleSound()}
        >
          <AdminIcon name="volume" /> Âm báo {data.sound ? "bật" : "tắt"}
        </button>
      </div>
      {filterOpen ? (
        <AdminDialog title="Bộ lọc đơn hàng" onClose={() => setFilterOpen(false)}>
          <form
            className="admin-dialog-form"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const next: OrderFilters = { search: filters.search };
              for (const key of [
                "status",
                "paymentStatus",
                "fulfillmentMethod",
                "paymentMethod",
                "deliveryIssue",
                "cancelRequested",
              ] as const) {
                Object.assign(next, { [key]: String(form.get(key) ?? "") });
              }
              setFilters(next);
              setView("filtered");
              setPages({});
              setFilterOpen(false);
            }}
          >
            <div className="admin-dialog-body admin-stack">
              <label className="admin-field">
                Tiến độ
                <select name="status" defaultValue={filters.status ?? ""}>
                  <option value="">Tất cả</option>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="admin-field">
                Tiền
                <select name="paymentStatus" defaultValue={filters.paymentStatus ?? ""}>
                  <option value="">Tất cả</option>
                  <option value="unpaid">Chưa thu</option>
                  <option value="paid">Đã thu</option>
                  <option value="refund_pending">Cần hoàn</option>
                  <option value="refunded">Đã hoàn</option>
                </select>
              </label>
              <label className="admin-field">
                Cách nhận
                <select name="fulfillmentMethod" defaultValue={filters.fulfillmentMethod ?? ""}>
                  <option value="">Tất cả</option>
                  <option value="delivery">Giao hàng</option>
                  <option value="pickup">Đến lấy</option>
                </select>
              </label>
              <label className="admin-field">
                Thanh toán
                <select name="paymentMethod" defaultValue={filters.paymentMethod ?? ""}>
                  <option value="">Tất cả</option>
                  <option value="cod">COD</option>
                  <option value="bank_transfer">Chuyển khoản</option>
                </select>
              </label>
              {[
                ["deliveryIssue", "Lỗi giao"],
                ["cancelRequested", "Khách xin hủy"],
              ].map(([key, label]) => (
                <label className="admin-field" key={key}>
                  {label}
                  <select name={key} defaultValue={filters[key as keyof OrderFilters] ?? ""}>
                    <option value="">Tất cả</option>
                    <option value="true">Có</option>
                    <option value="false">Không</option>
                  </select>
                </label>
              ))}
            </div>
            <footer className="admin-dialog-footer">
              <button className="admin-button admin-button--primary">Áp dụng</button>
            </footer>
          </form>
        </AdminDialog>
      ) : null}
      {failureOpen ? (
        <AdminDialog
          title={`Lỗi gửi · ${data.failures?.total ?? "…"} toàn cửa hàng`}
          drawer
          onClose={() => setFailureOpen(false)}
        >
          <div className="admin-dialog-body admin-stack">
            <p className="admin-muted">
              Tối đa 20 lỗi gần nhất, độc lập bộ lọc đơn. Gửi lại link có chủ đích hoặc liên hệ
              khách; không mở lại outbox cũ.
            </p>
            <div className="admin-stack">
              {data.failuresError ? <AdminError error={data.failuresError} /> : null}
              {!data.failures && !data.failuresError ? (
                <p role="status">Đang đọc lỗi gửi…</p>
              ) : null}
              {data.failures?.items.map((failure) => (
                <section className="admin-detail-section" key={failure.id}>
                  <strong>
                    {failure.kind} · {failure.channel}
                  </strong>
                  <p>
                    {moment(failure.exhaustedAt)} · {failure.attempts} lần thử
                  </p>
                  <p className="admin-break">{failure.id}</p>
                  <p>{failure.lastError ?? "Không có mã lỗi"}</p>
                  {failure.orderId ? (
                    <button
                      className="admin-button admin-button--compact"
                      onClick={() => {
                        setFailureOpen(false);
                        open(failure.orderId!);
                      }}
                    >
                      Xem đơn liên quan
                    </button>
                  ) : (
                    <p>Không gắn đơn. Tra cứu theo mã lỗi gửi ở vận hành.</p>
                  )}
                </section>
              ))}
              {data.failures?.total === 0 ? (
                <p className="admin-empty">Chưa có lỗi gửi hết lượt.</p>
              ) : null}
            </div>
          </div>
        </AdminDialog>
      ) : null}
      {selected && !payments ? (
        <OrderDrawer
          key={selected}
          id={selected}
          onClose={() => setSelected(null)}
          onChanged={data.refresh}
          onPayments={(orderId, principalId) => setPayments({ orderId, principalId })}
        />
      ) : null}
    </>
  );
}
