import type { Locale } from "@/lib/storefront-locale";

const infoLabel = (name: string) => `Product info: ${name}`;

const en = {
  addToCart: (name: string) => `Add ${name} to cart`,
  unitDescription: (unit: string) => ` Unit: ${unit}.`,
  loadingPrice: "Loading price…",
  retryPrice: "Retry price",
  infoTitle: "PRODUCT INFO",
  showInfo: "PRODUCT INFO",
  hideInfo: "CLOSE INFO",
  showInfoLabel: infoLabel,
  hideInfoLabel: infoLabel,
  source: "SOURCE",
  cane: "CANE",
  format: "FORMAT",
  use: "USE",
};

export const catalogCopy = {
  en,
  vi: {
    addToCart: (name: string) => `Thêm ${name} vào giỏ hàng`,
    unitDescription: (unit: string) => ` Quy cách: ${unit}.`,
    loadingPrice: "Đang tải giá…",
    retryPrice: "Tải lại giá",
    infoTitle: "THÔNG TIN SẢN PHẨM",
    showInfo: "THÔNG TIN",
    hideInfo: "THU GỌN",
    showInfoLabel: (name: string) => `Thông tin sản phẩm: ${name}`,
    hideInfoLabel: (name: string) => `Thu gọn thông tin sản phẩm: ${name}`,
    source: "NGUYÊN LIỆU",
    cane: "MÍA",
    format: "DẠNG",
    use: "CÁCH DÙNG",
  },
} satisfies Record<Locale, typeof en>;
