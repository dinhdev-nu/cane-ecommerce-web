import type { Locale } from "@/lib/storefront-locale";
import { localizedProducts, products } from "../catalog/catalog";
import type { GuestOrder } from "./types";

type Status = GuestOrder["order"]["status" | "paymentStatus"];
export const orderLabels = {
  en: {
    awaiting_payment: "Awaiting payment",
    confirmed: "Confirmed",
    preparing: "Preparing",
    ready_for_pickup: "Ready for pickup",
    shipping: "Shipping",
    completed: "Completed",
    cancelled: "Cancelled",
    unpaid: "Unpaid",
    paid: "Paid",
    refund_pending: "Refund pending",
    refunded: "Refunded",
  },
  vi: {
    awaiting_payment: "Chờ thanh toán",
    confirmed: "Đã xác nhận",
    preparing: "Đang chuẩn bị",
    ready_for_pickup: "Sẵn sàng để nhận",
    shipping: "Đang giao hàng",
    completed: "Đã hoàn tất",
    cancelled: "Đã hủy",
    unpaid: "Chưa thanh toán",
    paid: "Đã thanh toán",
    refund_pending: "Chờ hoàn tiền",
    refunded: "Đã hoàn tiền",
  },
} satisfies Record<Locale, Record<Status, string>>;

// Translate known names, but never replace an order's saved size with today's pack size.
const viProducts = localizedProducts("vi");
const viNames = new Map(
  products.map(({ name, id }) => [name, viProducts.find((item) => item.id === id)?.name ?? name]),
);

export function orderItemName(name: string, locale: Locale) {
  return locale === "vi" ? (viNames.get(name) ?? name) : name;
}

export function orderUnitLabel(unit: string, locale: Locale) {
  if (locale !== "vi") return unit;
  return unit
    .replace(/^Bottle (?=\d)/, "Chai ")
    .replace(/^Cup (?=\d)/, "Ly ")
    .replace(/^Pouch (?=\d)/, "Túi ")
    .replace(/^Jar (?=\d)/, "Hũ ")
    .replace(/ \(with ice\)$/, " (có đá)");
}

// The guest API supplies public timeline labels as English text, without event IDs.
const preparing = "Preparing order";
const cancelled = "Order cancelled";
const deliveryClosed = "Delivery closed";
const timelineVi = new Map([
  ["Order placed", "Đã đặt hàng"],
  [preparing, "Đang chuẩn bị đơn hàng"],
  ["Order shipped", "Đã gửi hàng"],
  ["Ready for pickup", orderLabels.vi.ready_for_pickup],
  ["Order completed", "Đã hoàn tất đơn hàng"],
  [cancelled, "Đã hủy đơn hàng"],
  [deliveryClosed, "Đã đóng đơn do giao hàng không thành công"],
  ["Cancellation requested", "Đã yêu cầu hủy đơn"],
  ["Refund recorded", "Đã ghi nhận hoàn tiền"],
  ["Payment recorded", "Đã ghi nhận thanh toán"],
]);

export function timelineMarker(label: string, status: GuestOrder["order"]["status"]) {
  if (label === cancelled || label === deliveryClosed) return "dot";
  return label === preparing && status === "preparing" ? "clock" : "check";
}

export function timelineLabel(label: string, locale: Locale) {
  return locale === "vi" ? (timelineVi.get(label) ?? label) : label;
}

const orderTimeZone = "Asia/Ho_Chi_Minh";
const vietnamTime = new Intl.DateTimeFormat("vi-VN", {
  timeZone: orderTimeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatOrderTime(value: string, locale: Locale) {
  const date = new Date(value);
  return locale === "vi"
    ? vietnamTime.format(date).replace(/^(\d+:\d+),? /, "$1 · ")
    : date.toLocaleString(locale, { timeZone: orderTimeZone });
}
