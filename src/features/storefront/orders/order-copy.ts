import type { Locale } from "@/lib/storefront-locale";

const en = {
  lookup: "LOOKUP",
  orderNumber: "ORDER NO.",
  cancelTitle: "REQUEST CANCEL",
  loadTitle: "Order unavailable",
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
    status:
      "The payment badge shows the current status. Contact CANE if you need help with a payment or refund.",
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
    lookup: "TRA CỨU",
    orderNumber: "MÃ ĐƠN",
    cancelTitle: "YÊU CẦU HỦY",
    loadTitle: "Không tải được đơn hàng",

    dialog: {
      title: "ĐƠN HÀNG",
      close: "Đóng đơn hàng",
    },
    session: {
      invalidLink:
        "Liên kết xem đơn không hợp lệ, đã hết hạn hoặc đã được thay thế. Hãy liên hệ CANE để nhận liên kết mới.",
      loadFailed: "Kiểm tra kết nối rồi thử lại.\nNếu vẫn gặp lỗi, hãy liên hệ CANE.",
      retry: "Thử lại",
      supportUnavailable: "Chưa có thông tin liên hệ.",
      loading: "Đang tải đơn hàng của bạn…",
    },
    details: {
      tabList: "Thông tin đơn hàng",
      tabs: ["Chi tiết", "Thanh toán", "Cập nhật"],
      pickup: "Nhận tại cửa hàng",
      deliveryIssue: "Giao hàng gặp sự cố",
      closed: {
        delivery_failed: "Đơn hàng đã đóng do giao hàng không thành công.",
        before_handover: "Đơn hàng đã bị hủy trước khi bàn giao.",
      },
      fee: { pickup: "Phí nhận tại cửa hàng", delivery: "Phí giao hàng" },
      destination: { pickup: "Nhận tại cửa hàng", delivery: "Giao đến" },
      noUpdates: "Chưa có cập nhật công khai nào.",
      supportUnavailable: "Chưa có thông tin liên hệ.",
      automaticUpdates: "Tự cập nhật tối đa 5 phút khi mở đơn.",
      manualUpdates: "Tải lại để xem thông tin mới nhất.",
      refreshing: "Đang tải lại…",
      refresh: "Tải lại",
    },
    cancellation: {
      request: "Yêu cầu hủy đơn",
      requested: "Đã gửi yêu cầu hủy. CANE sẽ xem xét yêu cầu của bạn. Đơn hàng vẫn chưa bị hủy.",
      confirmation: "CANE sẽ liên hệ để xử lý. Đơn chưa bị hủy khi bạn gửi yêu cầu.",
      reason: "Lý do (không bắt buộc)",
      keep: "Giữ đơn hàng",
      sending: "Đang gửi…",
      send: "Gửi yêu cầu hủy",
      errors: {
        conflict: "Đơn đã thay đổi. Yêu cầu hủy chưa được gửi.",
        unconfirmed:
          "Chưa thể xác nhận yêu cầu của bạn. Hãy tải lại đơn hàng trước khi thử lại vì yêu cầu có thể đã được ghi nhận.",
      },
    },
    payment: {
      status:
        "Nhãn thanh toán cho biết trạng thái hiện tại. Hãy liên hệ CANE nếu bạn cần hỗ trợ về thanh toán hoặc hoàn tiền.",
      manualConfirmation:
        "CANE sẽ kiểm tra và xác nhận chuyển khoản.\nĐơn không tự hủy khi đến giờ nhắc.",
      awaitingConfirmation:
        "Thanh toán đang chờ xác nhận. Hãy tải lại trang để xem trạng thái mới nhất.",
      reminder: "Nhắc thanh toán lúc",
      deadline: "Hạn thanh toán:",
    },
  },
} satisfies Record<Locale, typeof en>;
