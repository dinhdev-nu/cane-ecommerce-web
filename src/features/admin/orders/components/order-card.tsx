"use client";
import { useEffect, useRef, useState } from "react";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminIcon } from "@/components/admin/ui/icon";
import { readOrder } from "../api";
import type { Preview, PreviewQueue } from "../preview-queue";
import type { OrderSummary } from "../types";
import { money, moment, paymentLabels } from "../utils";
export function OrderCard({
  order,
  queue,
  onOpen,
}: {
  order: OrderSummary;
  queue: PreviewQueue;
  onOpen: () => void;
}) {
  const { client } = useAdmin();
  const ref = useRef<HTMLButtonElement>(null);
  const [preview, setPreview] = useState<Preview | undefined>(() => queue.get(order.id));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        void queue
          .request(order.id, (signal) => readOrder(client, order.id, signal))
          .then((value) => {
            if (active) {
              if (value) setPreview(value);
              else setFailed(true);
            }
          });
      },
      { rootMargin: "60px" },
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [client, order.id, queue]);
  return (
    <div className="admin-card-wrap">
      <button
        ref={ref}
        className={`admin-order-card${order.deliveryIssue || order.cancelRequested ? " admin-card-flag" : ""}`}
        onClick={onOpen}
      >
        <span className="admin-card-meta">
          <span>{order.orderNumber}</span>
          <time dateTime={order.createdAt}>{moment(order.createdAt)}</time>
        </span>
        <span className="admin-card-title">
          <strong>{order.recipient.name ?? "Đã xóa thông tin người nhận"}</strong>
          <strong>{money(order.totalVnd)}</strong>
        </span>
        <span className="admin-card-preview">
          {preview
            ? preview.map((item) => `${item.name} × ${item.quantity}`).join(" · ")
            : failed
              ? "Chưa tải được món"
              : "Đang tải món…"}
        </span>
        <span className="admin-card-badges">
          <span className="admin-badge admin-badge--compact">
            <AdminIcon name={order.fulfillmentMethod === "delivery" ? "truck" : "clock"} />
            {order.fulfillmentMethod === "delivery" ? "Giao hàng" : "Đến lấy"}
          </span>
          <span
            className={`admin-badge admin-badge--compact${order.paymentStatus === "refund_pending" ? " admin-badge-danger" : ""}`}
          >
            {order.paymentMethod === "cod" ? "COD" : "CK"} · {paymentLabels[order.paymentStatus]}
          </span>
          {order.deliveryIssue ? (
            <span className="admin-badge admin-badge--compact admin-badge-danger">Lỗi giao</span>
          ) : null}
          {order.cancelRequested ? (
            <span className="admin-badge admin-badge--compact admin-badge-danger">
              Khách xin hủy
            </span>
          ) : null}
        </span>
      </button>
      {failed ? (
        <button
          className="admin-text-button admin-preview-retry"
          onClick={() => {
            setFailed(false);
            void queue
              .request(order.id, (signal) => readOrder(client, order.id, signal))
              .then((value) => {
                if (value) setPreview(value);
                else setFailed(true);
              });
          }}
        >
          Thử lại món · {order.orderNumber}
        </button>
      ) : null}
    </div>
  );
}
