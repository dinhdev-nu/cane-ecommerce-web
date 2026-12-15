import type { Locale } from "@/lib/storefront-locale";

// Labels shared by the cart, checkout and order details.
const en = {
  priceUnavailable: "Price unavailable",
  checkout: "CHECKOUT",
  delivery: "Delivery",
  subtotal: "Subtotal",
  total: "TOTAL",
  callCane: "Call CANE",
  copied: "Copied.",
  bank: "BANK",
  accountName: "ACCOUNT NAME",
  accountNumber: "ACCOUNT NUMBER",
  copyAccountNumber: "Copy account number",
  transferContent: "TRANSFER CONTENT",
  copyTransferContent: "Copy transfer content",
};

export const commerceCopy = {
  en,
  vi: {
    priceUnavailable: "Chưa có giá",
    checkout: "THANH TOÁN",
    delivery: "Giao hàng",
    subtotal: "Tạm tính",
    total: "TỔNG CỘNG",
    callCane: "Gọi CANE",
    copied: "Đã sao chép.",
    bank: "NGÂN HÀNG",
    accountName: "TÊN CHỦ TÀI KHOẢN",
    accountNumber: "SỐ TÀI KHOẢN",
    copyAccountNumber: "Sao chép số tài khoản",
    transferContent: "NỘI DUNG CHUYỂN KHOẢN",
    copyTransferContent: "Sao chép nội dung chuyển khoản",
  },
} satisfies Record<Locale, typeof en>;
