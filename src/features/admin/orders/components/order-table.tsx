import { AdminTableRegion } from "@/components/admin/ui/table-region";
import { AdminIcon } from "@/components/admin/ui/icon";
import type { OrderSummary } from "../types";
import { money, moment, statusLabels, paymentLabels } from "../utils";
export function OrderTable({
  orders,
  onOpen,
}: {
  orders: OrderSummary[];
  onOpen: (id: string) => void;
}) {
  return (
    <AdminTableRegion label="Danh sách đơn hàng">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Đơn hàng / Tạo lúc</th>
            <th>Khách hàng</th>
            <th>Nhận hàng</th>
            <th>Thanh toán</th>
            <th>Tổng cộng</th>
            <th>Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>
                <button className="admin-text-button" onClick={() => onOpen(order.id)}>
                  <strong>{order.orderNumber}</strong>
                </button>
                <small className="admin-table-sub">{moment(order.createdAt)}</small>
              </td>
              <td>{order.recipient.name ?? "Đã xóa thông tin người nhận"}</td>
              <td>
                <span className="admin-actions">
                  <AdminIcon name={order.fulfillmentMethod === "delivery" ? "truck" : "clock"} />
                  {order.fulfillmentMethod === "delivery" ? "Giao hàng" : "Đến lấy"}
                </span>
              </td>
              <td>
                {order.paymentMethod === "cod" ? "COD" : "Chuyển khoản"}
                <small className="admin-table-sub">{paymentLabels[order.paymentStatus]}</small>
              </td>
              <td>
                <strong>{money(order.totalVnd)}</strong>
              </td>
              <td>
                <span className="admin-badge">{statusLabels[order.status]}</span>
                {order.deliveryIssue ? (
                  <small className="admin-table-sub admin-text-danger">Lỗi giao</small>
                ) : null}
                {order.cancelRequested ? (
                  <small className="admin-table-sub admin-text-danger">Khách xin hủy</small>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </AdminTableRegion>
  );
}
