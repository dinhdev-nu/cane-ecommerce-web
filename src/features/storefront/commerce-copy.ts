import { formatVnd } from "@/lib/money";
import type { Locale } from "@/lib/storefront-locale";

// Keep the cart heading compact. V4 separates the currency suffix on amount lines.
export function displayAmount(value: number, locale: Locale) {
  const amount = formatVnd(value);
  return locale === "vi" ? amount.replace(/đ$/, "\u00a0đ") : amount;
}

// Labels shared by the cart, checkout and order details.
const en = {
  copy: "Copy",
  accountTouch: "Press and hold the account number to copy it.",
  contentTouch: "Press and hold the reference to copy it.",
  accountFail: "Select the account number and copy it manually.",
  contentFail: "Select the reference and copy it manually.",
  noBank: "Bank instructions are unavailable",
  bankContact: "Contact CANE before transferring money.",
  status: "Order status",
  payment: "Payment",
  method: "Fulfilment",
  bankTotal: "Amount to transfer",
  contactZalo: "Contact on Zalo",
  reference: "Order / transfer reference",
  priceUnavailable: "Price unavailable",
  checkout: "CHECKOUT",
  delivery: "Delivery",
  subtotal: "Subtotal",
  total: "TOTAL",
  callCane: "Call CANE",
  copied: "Copied.",
  copiedButton: "Copied",
  bankDetails: "Bank details",
  viewQr: "Show QR",
  saveQr: "Save QR",
  qrLabel: (reference: string) => `Bank transfer QR for order ${reference}`,
  qrLoading: "Preparing QR…",
  qrUnavailable: "QR unavailable. Enter the details above to make your transfer.",
  saveUnavailable: "To save the QR image, press and hold it or right-click it.",
  orderNumber: "Order number",
  accountName: "Account name",
  accountNumber: "Account number",
  copyAccountNumber: "Copy account number",
  transferContent: "Transfer reference",
  copyTransferContent: "Copy transfer content",
};

export const commerceCopy = {
  en,
  vi: {
    copy: "Sao chép",
    accountTouch: "Chưa sao chép được. Nhấn giữ số tài khoản.",
    contentTouch: "Chưa sao chép được. Nhấn giữ mã đơn.",
    accountFail: "Chưa sao chép được. Chọn số tài khoản để chép thủ công.",
    contentFail: "Chưa sao chép được. Chọn mã đơn để chép thủ công.",
    noBank: "Chưa có hướng dẫn chuyển khoản",
    bankContact: "Liên hệ CANE trước khi chuyển tiền.",
    status: "Trạng thái đơn",
    payment: "Thanh toán",
    method: "Cách nhận",
    bankTotal: "Số tiền cần chuyển",
    contactZalo: "Liên hệ Zalo",
    reference: "Mã đơn · Nội dung chuyển khoản",

    priceUnavailable: "Chưa có giá",
    checkout: "THANH TOÁN",
    delivery: "Giao hàng",
    subtotal: "Tạm tính",
    total: "TỔNG CỘNG",
    callCane: "Gọi CANE",
    copied: "Đã sao chép.",
    copiedButton: "Đã chép",
    bankDetails: "Xem số tài khoản",
    viewQr: "Xem mã QR",
    saveQr: "Tải mã QR",
    qrLabel: (reference: string) => `Mã QR chuyển khoản cho đơn ${reference}`,
    qrLoading: "Đang tạo mã QR…",
    qrUnavailable: "Chưa có mã QR. Bạn có thể nhập thông tin bên trên để chuyển khoản.",
    saveUnavailable: "Nhấn giữ hoặc nhấp chuột phải vào mã QR để lưu ảnh.",
    orderNumber: "Mã đơn",
    accountName: "Chủ tài khoản",
    accountNumber: "Số tài khoản",
    copyAccountNumber: "Sao chép số tài khoản",
    transferContent: "Nội dung chuyển khoản",
    copyTransferContent: "Sao chép nội dung chuyển khoản",
  },
} satisfies Record<Locale, typeof en>;
