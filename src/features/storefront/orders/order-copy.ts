import type { Locale } from "@/lib/storefront-locale";

const en = {
  dialog: {
    title: "YOUR ORDER",
    close: "Close order",
  },
  session: {
    invalidLink:
      "This order link is invalid, has expired or has been replaced. Contact CANE to request a new link.",
    loadFailed: "We could not load your order. Your order has not been changed.",
    retry: "Try again",
    supportUnavailable: "Support details are currently unavailable. Please try again later.",
    loading: "Loading your order…",
  },
  details: {
    tabList: "Order information",
    tabs: ["Details", "Payment", "Updates"] satisfies [string, string, string],
    pickup: "Pickup",
    deliveryIssue: "The delivery needs attention. Contact CANE for help.",
    closed: {
      delivery_failed: "This order was closed after unsuccessful delivery.",
      before_handover: "This order was cancelled before handover.",
    },
    fee: { pickup: "Pickup", delivery: "Delivery" },
    destination: { pickup: "PICKUP", delivery: "DELIVERY TO" },
    noUpdates: "No public updates yet.",
    supportUnavailable: "Support details are currently unavailable. Try again later.",
    automaticUpdates: "Automatic updates run for up to five minutes while this view is open.",
    manualUpdates: "Refresh to see the latest update.",
    refreshing: "Refreshing…",
    refresh: "Refresh order",
  },
  cancellation: {
    request: "Request cancel",
    requested:
      "Cancellation requested. CANE will review it. Your order has not been cancelled by this request.",
    confirmation:
      "This asks CANE to review your request. It does not cancel the order immediately.",
    reason: "Reason (optional)",
    keep: "Keep order",
    sending: "Sending…",
    send: "Send cancellation request",
    errors: {
      conflict: "The order has changed. Refresh its details before trying again.",
      unconfirmed:
        "We could not confirm your request. Refresh the order before retrying; your request may already be recorded.",
    },
  },
  payment: {
    copyManually: "Select the text and copy it manually.",
    status:
      "The payment badge shows the current status. Contact CANE if you need help with a payment or refund.",
    amount: "AMOUNT:",
    instructionsUnavailable:
      "Bank instructions are unavailable. Contact CANE before transferring money.",
    manualConfirmation:
      "CANE will check and confirm your transfer. The reminder time does not automatically cancel your order.",
    awaitingConfirmation:
      "Payment is awaiting confirmation. Refresh this page for the current status.",
    reminder: "Reminder time:",
    deadline: "Payment deadline:",
  },
};

export const orderCopy = {
  en,
  vi: {
    dialog: {
      title: "ĐƠN HÀNG CỦA BẠN",
      close: "Đóng đơn hàng",
    },
    session: {
      invalidLink:
        "Liên kết xem đơn không hợp lệ, đã hết hạn hoặc đã được thay thế. Hãy liên hệ CANE để nhận liên kết mới.",
      loadFailed: "Không thể tải đơn hàng. Đơn hàng của bạn vẫn được giữ nguyên.",
      retry: "Thử lại",
      supportUnavailable: "Hiện chưa có thông tin hỗ trợ. Vui lòng thử lại sau.",
      loading: "Đang tải đơn hàng của bạn…",
    },
    details: {
      tabList: "Thông tin đơn hàng",
      tabs: ["Chi tiết", "Thanh toán", "Cập nhật"],
      pickup: "Nhận tại cửa hàng",
      deliveryIssue: "Việc giao hàng đang gặp trục trặc. Hãy liên hệ CANE để được hỗ trợ.",
      closed: {
        delivery_failed: "Đơn hàng đã đóng do giao hàng không thành công.",
        before_handover: "Đơn hàng đã bị hủy trước khi bàn giao.",
      },
      fee: { pickup: "Phí nhận tại cửa hàng", delivery: "Phí giao hàng" },
      destination: { pickup: "NHẬN TẠI CỬA HÀNG", delivery: "GIAO ĐẾN" },
      noUpdates: "Chưa có cập nhật công khai nào.",
      supportUnavailable: "Hiện chưa có thông tin hỗ trợ. Hãy thử lại sau.",
      automaticUpdates:
        "Khi bạn mở màn hình này, thông tin đơn hàng sẽ tự động cập nhật trong tối đa 5 phút.",
      manualUpdates: "Tải lại để xem cập nhật mới nhất.",
      refreshing: "Đang tải lại…",
      refresh: "Tải lại đơn hàng",
    },
    cancellation: {
      request: "Yêu cầu hủy đơn",
      requested: "Đã gửi yêu cầu hủy. CANE sẽ xem xét yêu cầu của bạn. Đơn hàng vẫn chưa bị hủy.",
      confirmation: "CANE sẽ xem xét yêu cầu của bạn. Đơn hàng sẽ không bị hủy ngay.",
      reason: "Lý do (không bắt buộc)",
      keep: "Giữ đơn hàng",
      sending: "Đang gửi…",
      send: "Gửi yêu cầu hủy",
      errors: {
        conflict: "Đơn hàng đã thay đổi. Hãy tải lại thông tin đơn hàng trước khi thử lại.",
        unconfirmed:
          "Chưa thể xác nhận yêu cầu của bạn. Hãy tải lại đơn hàng trước khi thử lại vì yêu cầu có thể đã được ghi nhận.",
      },
    },
    payment: {
      copyManually: "Hãy chọn văn bản và sao chép thủ công.",
      status:
        "Nhãn thanh toán cho biết trạng thái hiện tại. Hãy liên hệ CANE nếu bạn cần hỗ trợ về thanh toán hoặc hoàn tiền.",
      amount: "SỐ TIỀN:",
      instructionsUnavailable:
        "Hiện chưa có hướng dẫn chuyển khoản. Hãy liên hệ CANE trước khi chuyển tiền.",
      manualConfirmation:
        "CANE sẽ kiểm tra và xác nhận khoản tiền bạn đã chuyển. Đơn hàng sẽ không tự động bị hủy khi đến giờ nhắc thanh toán.",
      awaitingConfirmation:
        "Thanh toán đang chờ xác nhận. Hãy tải lại trang để xem trạng thái mới nhất.",
      reminder: "Giờ nhắc thanh toán:",
      deadline: "Hạn thanh toán:",
    },
  },
} satisfies Record<Locale, typeof en>;
