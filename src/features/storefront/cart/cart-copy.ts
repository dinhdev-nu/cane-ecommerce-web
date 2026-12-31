import type { Locale } from "@/lib/storefront-locale";

const en = {
  open: (quantity: bigint) => `Open cart, ${quantity} items`,
  close: (quantity: bigint) => `Close cart, ${quantity} items`,
  title: "YOUR CART",
  estimate: "ESTIMATE",
  selection: "YOUR GOODNESS PICKS.",
  emptyTitle: "Your cart is empty",
  suggestion: "Try cane juice, cane tea or something sweet!",
  empty: "YOUR CART IS WAITING FOR GOODNESS.",
  browse: "EXPLORE CANE PICKS",
  quantity: "QTY",
  unitPrice: (price: string) => `${price} each`,
  decrease: (name: string) => `Decrease ${name} quantity`,
  remove: (name: string) => `Remove ${name}`,
  loadingPrices: "Loading prices…",
  estimateUnavailable: "The entire estimate is unavailable.",
  retryPrices: "Retry prices",
  estimateNote:
    "Estimate excludes delivery. Adding items does not reserve stock. Final price and availability are checked at checkout.",
  addedAnnouncement: "added to cart",
  addedToast: "ADDED TO CART",
};

export const cartCopy = {
  en,
  vi: {
    open: (quantity: bigint) => `Mở giỏ hàng, ${quantity} sản phẩm`,
    close: (quantity: bigint) => `Đóng giỏ hàng, ${quantity} sản phẩm`,
    title: "GIỎ HÀNG CỦA BẠN",
    estimate: "TẠM TÍNH",
    selection: "NHỮNG MÓN NGON BẠN ĐÃ CHỌN.",
    emptyTitle: "Giỏ hàng còn trống",
    suggestion: "Chọn nước mía, trà mía hay một món ngọt nhé!",
    empty: "BẠN CHƯA CHỌN MÓN NÀO.",
    browse: "KHÁM PHÁ CÁC MÓN TỪ MÍA",
    quantity: "SL",
    unitPrice: (price: string) => `Đơn giá ${price}`,
    decrease: (name: string) => `Giảm số lượng ${name}`,
    remove: (name: string) => `Xóa ${name}`,
    loadingPrices: "Đang tải giá…",
    estimateUnavailable: "Chưa tải được giá sản phẩm.",
    retryPrices: "Tải lại giá",
    estimateNote:
      "Chưa gồm phí giao hàng. CANE chưa giữ hàng và sẽ kiểm tra lại giá, số lượng khi thanh toán.",
    addedAnnouncement: "đã được thêm vào giỏ hàng",
    addedToast: "ĐÃ THÊM VÀO GIỎ HÀNG",
  },
} satisfies Record<Locale, typeof en>;
