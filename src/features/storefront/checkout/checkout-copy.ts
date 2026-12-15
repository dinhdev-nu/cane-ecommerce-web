import type { Locale } from "@/lib/storefront-locale";

const en = {
  pickup: "Pick up",
  pickupFee: "Pickup fee",
  deliveryFee: "Delivery fee",
  contactZalo: "Contact on Zalo",
  dialog: {
    thankYou: "THANK YOU!",
    close: "Close checkout",
    shopUnavailable: "Store information is unavailable. Your details and cart are kept.",
    retryShop: "Retry store information",
    loadingShop: "Loading store information…",
    cartKept: "Your cart is kept.",
  },
  verification: {
    notice:
      "We couldn’t confirm the result of your previous order. Check your confirmation email or contact CANE to verify whether it was received before placing another order.",
    contactCane: "Contact CANE",
    continueCheckout: "I’VE CHECKED · CONTINUE TO CHECKOUT",
  },
  details: {
    fulfillmentMethod: "Receive your order",
    privacyIntro:
      "CANE uses the information you provide to process your order, arrange delivery or pickup, and send updates. See our",
    privacyLink: "personal data policy (opens in a new tab)",
    privacyOutro: "to learn how long we keep your data and how to request corrections or deletion.",
    name: "FULL NAME",
    phone: "PHONE NUMBER",
    email: "EMAIL FOR ORDER UPDATES",
    deliveryUnavailable: "Delivery is currently unavailable. Choose pickup when available.",
    ward: "WARD",
    selectWard: "Select ward",
    streetAddress: "STREET AND HOUSE NUMBER",
    pickupAt: "PICK UP AT",
    note: "NOTE (OPTIONAL)",
    outsideHours: "Orders placed outside opening hours are processed when the store opens.",
    emptyCart: "Your cart is empty. Add items before checkout.",
    reviewOrder: "REVIEW ORDER",
  },
  review: {
    steps: "Checkout steps",
    backToDetails: "‹ Details",
    editCart: "Edit cart",
    cash: "Cash (COD)",
    bankTransfer: "Bank transfer",
    sendingNotice: "Sending your order… Please keep this page open.",
    pendingNotice:
      "The result is not confirmed yet. Keep this page open and retry the same request. Do not place a new order.",
    loadingQuote: "Checking items, delivery fee and total…",
    quoteUnavailable: "Could not check your order. Your cart and details are kept.",
    retryQuote: "Retry quote",
    freeDelivery: (amount: string) => `Add ${amount} for free delivery.`,
    totalChanged:
      "The total has changed. Review the new amounts above and confirm before placing your order.",
    cashOnPickup: "Pay in cash when you collect your order.",
    cashOnDelivery: "Pay in cash when your order arrives.",
    bankInstructions:
      "Bank details are provided after your order is recorded. CANE will confirm your transfer.",
    supportReference: "Support reference:",
    sending: "SENDING ORDER…",
    wait: (seconds: number) => `WAIT ${seconds}s`,
    retry: "RETRY SAME REQUEST",
    confirmTotal: (total: string) => `CONFIRM NEW TOTAL & PLACE ORDER · ${total}`,
    placeOrder: (total: string) => `PLACE ORDER · ${total}`,
  },
  result: {
    copyFailed: "Copy is unavailable. Select and copy the text manually.",
    payment: "Payment:",
    reference: "ORDER / TRANSFER REFERENCE",
    copyOrderNumber: "Copy order number",
    amount: "AMOUNT TO TRANSFER:",
    bankUnavailable: "Bank instructions are unavailable. Contact CANE before transferring money.",
    manualConfirmation:
      "CANE will confirm your transfer. Your order is not automatically cancelled after the reminder time.",
    awaitingConfirmation:
      "Payment is awaiting confirmation. Check the order for the current status.",
    viewOrder: "VIEW ORDER",
    linkUnavailable:
      "Your order is recorded, but its viewing link is unavailable. Contact CANE with the order number.",
    newOrder: "START A NEW ORDER",
  },
};

export const checkoutCopy = {
  en,
  vi: {
    pickup: "Nhận tại cửa hàng",
    pickupFee: "Phí nhận tại cửa hàng",
    deliveryFee: "Phí giao hàng",
    contactZalo: "Liên hệ qua Zalo",
    dialog: {
      thankYou: "CẢM ƠN BẠN!",
      close: "Đóng cửa sổ thanh toán",
      shopUnavailable:
        "Chưa tải được thông tin cửa hàng. Thông tin của bạn và giỏ hàng vẫn được giữ lại.",
      retryShop: "Thử tải lại thông tin cửa hàng",
      loadingShop: "Đang tải thông tin cửa hàng…",
      cartKept: "Giỏ hàng của bạn vẫn được giữ lại.",
    },
    verification: {
      notice:
        "Chưa thể xác nhận kết quả đặt hàng lần trước. Hãy kiểm tra email xác nhận hoặc liên hệ CANE để biết cửa hàng đã nhận đơn chưa trước khi đặt đơn khác.",
      contactCane: "Liên hệ CANE",
      continueCheckout: "TÔI ĐÃ KIỂM TRA · TIẾP TỤC THANH TOÁN",
    },
    details: {
      fulfillmentMethod: "Cách nhận hàng",
      privacyIntro:
        "CANE dùng thông tin bạn cung cấp để xử lý đơn, giao hoặc hẹn lấy hàng và gửi cập nhật. Xem",
      privacyLink: "chính sách dữ liệu cá nhân (mở tab mới)",
      privacyOutro: "để biết thời hạn lưu và cách yêu cầu chỉnh sửa hoặc xóa.",
      name: "HỌ VÀ TÊN",
      phone: "SỐ ĐIỆN THOẠI",
      email: "EMAIL NHẬN THÔNG BÁO ĐƠN HÀNG",
      deliveryUnavailable: "Hiện chưa thể giao hàng. Hãy chọn nhận tại cửa hàng nếu có thể.",
      ward: "PHƯỜNG, XÃ",
      selectWard: "Chọn phường, xã",
      streetAddress: "SỐ NHÀ VÀ TÊN ĐƯỜNG",
      pickupAt: "NHẬN HÀNG TẠI",
      note: "GHI CHÚ (KHÔNG BẮT BUỘC)",
      outsideHours: "Đơn đặt ngoài giờ mở cửa sẽ được xử lý khi cửa hàng mở cửa.",
      emptyCart: "Giỏ hàng đang trống. Hãy thêm sản phẩm trước khi thanh toán.",
      reviewOrder: "XEM LẠI ĐƠN HÀNG",
    },
    review: {
      steps: "Các bước thanh toán",
      backToDetails: "‹ Thông tin",
      editCart: "Sửa giỏ hàng",
      cash: "Tiền mặt (COD)",
      bankTransfer: "Chuyển khoản",
      sendingNotice: "Đang gửi đơn hàng… Vui lòng giữ trang này mở.",
      pendingNotice:
        "Chưa xác nhận được kết quả. Hãy giữ trang này mở và gửi lại cùng yêu cầu. Không đặt đơn mới.",
      loadingQuote: "Đang kiểm tra sản phẩm, phí giao hàng và tổng tiền…",
      quoteUnavailable:
        "Chưa thể kiểm tra đơn hàng. Giỏ hàng và thông tin của bạn vẫn được giữ lại.",
      retryQuote: "Thử tính lại",
      freeDelivery: (amount: string) => `Mua thêm ${amount} để được miễn phí giao hàng.`,
      totalChanged:
        "Tổng tiền đã thay đổi. Hãy kiểm tra các khoản tiền mới ở trên và xác nhận trước khi đặt hàng.",
      cashOnPickup: "Thanh toán bằng tiền mặt khi đến nhận hàng.",
      cashOnDelivery: "Thanh toán bằng tiền mặt khi được giao hàng.",
      bankInstructions:
        "Thông tin chuyển khoản sẽ hiện sau khi đơn hàng được ghi nhận. CANE sẽ xác nhận giao dịch của bạn.",
      supportReference: "Mã hỗ trợ:",
      sending: "ĐANG GỬI ĐƠN HÀNG…",
      wait: (seconds: number) => `CHỜ ${seconds} GIÂY`,
      retry: "GỬI LẠI YÊU CẦU",
      confirmTotal: (total: string) => `XÁC NHẬN VÀ ĐẶT HÀNG ·\u00a0${total}`,
      placeOrder: (total: string) => `ĐẶT HÀNG ·\u00a0${total}`,
    },
    result: {
      copyFailed: "Không thể sao chép tự động. Hãy chọn và sao chép nội dung theo cách thủ công.",
      payment: "Thanh toán:",
      reference: "MÃ ĐƠN HÀNG / MÃ THAM CHIẾU CHUYỂN KHOẢN",
      copyOrderNumber: "Sao chép mã đơn hàng",
      amount: "SỐ TIỀN CẦN CHUYỂN:",
      bankUnavailable: "Chưa có hướng dẫn chuyển khoản. Hãy liên hệ CANE trước khi chuyển tiền.",
      manualConfirmation:
        "CANE sẽ xác nhận giao dịch chuyển khoản của bạn. Đơn hàng không tự động bị hủy sau thời điểm nhắc thanh toán.",
      awaitingConfirmation:
        "Thanh toán đang chờ xác nhận. Hãy xem đơn hàng để biết trạng thái hiện tại.",
      viewOrder: "XEM ĐƠN HÀNG",
      linkUnavailable:
        "Đơn hàng đã được ghi nhận nhưng chưa có liên kết xem đơn. Vui lòng liên hệ CANE và cung cấp mã đơn hàng.",
      newOrder: "TẠO ĐƠN HÀNG MỚI",
    },
  },
} satisfies Record<Locale, typeof en>;
