import type { Metadata } from "next";
import { StorefrontMotion } from "@/components/storefront/motion/scene/storefront-motion";
import { getStorefrontSite } from "@/config/storefront/site";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { ShopSupport } from "@/features/storefront/shop/components/shop-support";
import styles from "./privacy.module.css";

export const metadata: Metadata = {
  title: "Chính sách dữ liệu cá nhân",
  description: "Cách CANE xử lý, lưu giữ và xóa dữ liệu cá nhân khi khách đặt hàng.",
  alternates: { canonical: storefrontRoutes.privacy },
};

export default function PrivacyPage() {
  return (
    <main
      id="main"
      data-page-path={storefrontRoutes.privacy}
      tabIndex={-1}
      className="storefront-main"
    >
      <StorefrontMotion>
        <article
          lang="vi"
          className={`${styles.policy} storefront-copyable`}
          aria-labelledby="privacy-title"
        >
          <h1 id="privacy-title" data-motion="pop">
            Chính sách dữ liệu cá nhân
          </h1>
          <p>
            Trương Bá Định, cá nhân kinh doanh dưới thương hiệu CANE, phụ trách xử lý dữ liệu của
            khách đặt hàng.
          </p>

          <h2>Thông tin CANE sử dụng</h2>
          <p>
            CANE dùng tên, số điện thoại, email, địa chỉ giao hàng nếu có và ghi chú anh/chị cung
            cấp để nhận và thực hiện đơn, thông báo trạng thái, đối soát thanh toán, hoàn tiền và xử
            lý yêu cầu hỗ trợ. CANE lưu thông tin đơn và giao dịch cần thiết để thực hiện nghĩa vụ
            về hợp đồng, thuế và kế toán.
          </p>

          <h2>Nơi lưu và bên nhận dữ liệu</h2>
          <p>
            CANE dùng hạ tầng lưu trữ, sao lưu và gửi email của AWS tại Singapore. Nhà cung cấp
            email và kênh hỗ trợ xử lý thông tin cần cho việc gửi hoặc trả lời. Khi giao hàng, bên
            thực hiện giao nhận được cung cấp thông tin cần để giao đơn. CANE cung cấp dữ liệu cho
            cơ quan có thẩm quyền khi pháp luật yêu cầu.
          </p>

          <h2>Thời hạn lưu giữ</h2>
          <p>
            CANE xóa hoặc ẩn thông tin giao nhận trong hệ thống vận hành sau 90 ngày, tính từ lúc
            đơn đã hoàn tất hoặc hủy và các việc thu tiền, hoàn tiền, đối soát, khiếu nại hoặc tranh
            chấp liên quan đã kết thúc. Log kỹ thuật được lưu 30 ngày. Bản sao lưu hết hạn theo lịch
            sao lưu.
          </p>
          <p>
            Hồ sơ hợp đồng trực tuyến được lưu ít nhất 3 năm từ khi giao kết. Tài liệu kế toán được
            lưu tối thiểu 5 năm và hóa đơn được lưu theo quy định về thuế. CANE giới hạn quyền truy
            cập đối với thông tin cần giữ lại để thực hiện các nghĩa vụ này.
          </p>

          <h2>Liên hệ về dữ liệu của anh/chị</h2>
          <p>
            Anh/chị có thể yêu cầu xem, chỉnh sửa, xóa hoặc hạn chế xử lý dữ liệu, hoặc gửi khiếu
            nại qua kênh hỗ trợ của CANE. CANE có thể cần xác minh thông tin đơn ở mức tối thiểu
            trước khi xử lý yêu cầu.
          </p>
          <ShopSupport email={getStorefrontSite().supportEmail} />
        </article>
      </StorefrontMotion>
    </main>
  );
}
