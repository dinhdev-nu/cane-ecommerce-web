import type { OrderStatus, PaymentStatus } from "./types";
export const statusLabels: Record<OrderStatus, string> = {
  awaiting_payment: "Chờ chuyển khoản",
  confirmed: "Cần chuẩn bị",
  preparing: "Đang chuẩn bị",
  shipping: "Đang giao",
  ready_for_pickup: "Chờ khách lấy",
  completed: "Hoàn tất",
  cancelled: "Đã hủy",
};
export const paymentLabels: Record<PaymentStatus, string> = {
  unpaid: "Chưa thu",
  paid: "Đã thu",
  refund_pending: "Cần hoàn",
  refunded: "Đã hoàn",
};
export const money = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
export const moment = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(value))
    : "—";
export function integer(value: FormDataEntryValue | null, min = 0) {
  if (typeof value !== "string" || !/^-?\d+$/.test(value.trim()))
    throw new Error("Vui lòng nhập số nguyên hợp lệ.");
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min)
    throw new Error("Số tiền/số lượng nằm ngoài giới hạn.");
  return parsed;
}
