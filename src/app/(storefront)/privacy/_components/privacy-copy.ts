import type { Locale } from "@/lib/storefront-locale";

const en = {
  title: "Personal Data Policy",
  intro:
    "Trương Bá Định, who trades as CANE, is responsible for processing the personal data of customers who place orders.",
  usage: {
    title: "Information CANE uses",
    body: "CANE uses your name, phone number, email address, delivery address if applicable, and any notes you provide to accept and fulfill orders, send status updates, reconcile payments, issue refunds and handle support requests. CANE keeps the order and transaction information it needs to meet its contractual, tax and accounting obligations.",
  },
  storage: {
    title: "Where CANE stores your data and who receives it",
    body: "CANE uses AWS infrastructure in Singapore for data storage, backups and email delivery. Email and support providers process the information they need to send messages or respond to you. For deliveries, CANE shares the details the delivery provider needs to deliver your order. CANE provides data to the competent authorities when required by law.",
  },
  retention: {
    title: "How long CANE keeps your data",
    operational:
      "CANE deletes or hides delivery and pickup details in its operational systems after 90 days. This period starts once the order has been completed or canceled and all related payment collection, refunds, reconciliation, complaints and disputes have been resolved. CANE keeps technical logs for 30 days. Backups expire according to the backup schedule.",
    records:
      "CANE retains online contract records for at least 3 years from the date the contract is entered into. CANE keeps accounting documents for at least 5 years and invoices as required by tax regulations. CANE restricts access to information it must retain to meet these obligations.",
  },
  contact: {
    title: "Contacting CANE about your data",
    body: "You can use CANE’s support channels to ask to view, correct or delete your data, restrict its processing or submit a complaint. CANE may need to verify a minimal set of order details before handling your request.",
  },
};

export const privacyCopy = {
  en,
  vi: {
    title: "Chính sách dữ liệu cá nhân",
    intro:
      "Trương Bá Định, cá nhân kinh doanh dưới thương hiệu CANE, phụ trách xử lý dữ liệu của khách đặt hàng.",
    usage: {
      title: "Thông tin CANE sử dụng",
      body: "CANE dùng tên, số điện thoại, email, địa chỉ giao hàng nếu có và ghi chú bạn cung cấp để nhận và thực hiện đơn, thông báo trạng thái, đối soát thanh toán, hoàn tiền và xử lý yêu cầu hỗ trợ. CANE lưu thông tin đơn và giao dịch cần thiết để thực hiện nghĩa vụ về hợp đồng, thuế và kế toán.",
    },
    storage: {
      title: "Nơi lưu và bên nhận dữ liệu",
      body: "CANE dùng hạ tầng lưu trữ, sao lưu và gửi email của AWS tại Singapore. Nhà cung cấp email và kênh hỗ trợ xử lý thông tin cần cho việc gửi hoặc trả lời. Khi giao hàng, bên thực hiện giao nhận được cung cấp thông tin cần để giao đơn. CANE cung cấp dữ liệu cho cơ quan có thẩm quyền khi pháp luật yêu cầu.",
    },
    retention: {
      title: "Thời hạn lưu giữ",
      operational:
        "CANE xóa hoặc ẩn thông tin giao nhận trong hệ thống vận hành sau 90 ngày, tính từ lúc đơn đã hoàn tất hoặc hủy và các việc thu tiền, hoàn tiền, đối soát, khiếu nại hoặc tranh chấp liên quan đã kết thúc. Log kỹ thuật được lưu 30 ngày. Bản sao lưu hết hạn theo lịch sao lưu.",
      records:
        "Hồ sơ hợp đồng trực tuyến được lưu ít nhất 3 năm từ khi giao kết. Tài liệu kế toán được lưu tối thiểu 5 năm và hóa đơn được lưu theo quy định về thuế. CANE giới hạn quyền truy cập đối với thông tin cần giữ lại để thực hiện các nghĩa vụ này.",
    },
    contact: {
      title: "Liên hệ về dữ liệu của bạn",
      body: "Bạn có thể yêu cầu xem, chỉnh sửa, xóa hoặc hạn chế xử lý dữ liệu, hoặc gửi khiếu nại qua kênh hỗ trợ của CANE. CANE có thể cần xác minh thông tin đơn ở mức tối thiểu trước khi xử lý yêu cầu.",
    },
  },
} satisfies Record<Locale, typeof en>;
