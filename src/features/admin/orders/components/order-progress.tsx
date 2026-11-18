import type { OrderDetail } from "../types";
export function OrderProgress({ order }: { order: OrderDetail["order"] }) {
  const current =
    order.status === "completed"
      ? 2
      : ["shipping", "ready_for_pickup"].includes(order.status)
        ? 1
        : ["confirmed", "preparing"].includes(order.status)
          ? 0
          : -1;
  const labels = [
    order.status === "preparing" ? "Đang chuẩn bị" : "Cần chuẩn bị",
    order.status === "shipping"
      ? "Đang giao"
      : order.status === "ready_for_pickup"
        ? "Sẵn sàng lấy"
        : order.fulfillmentMethod === "delivery"
          ? "Bàn giao giao hàng"
          : "Bàn giao tại shop",
    "Đã nhận",
  ];
  return (
    <ol className="admin-progress" aria-label="Tiến độ nhận hàng">
      {labels.map((label, index) => (
        <li
          key={index}
          className={
            order.status === "completed" || index < current
              ? "admin-step-done"
              : index === current
                ? "admin-step-current"
                : ""
          }
          aria-current={index === current ? "step" : undefined}
        >
          <span aria-hidden="true" />
          {label}
          {index === 1 && order.deliveryIssue ? (
            <small className="admin-text-danger">Lỗi giao</small>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
