# Bảo trì Storefront

Tra thiết kế màn hình, quy tắc đặt hàng và hợp đồng API tại [thiết kế Storefront](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/02-storefront-design.md) và [thiết kế API](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/03-api-design.md) của Cane-MVP. Hướng dẫn này ghi cách FE sử dụng các hợp đồng đó.

## Chạy với Backend

1. Dùng Node và pnpm theo `package.json`, cài bằng `pnpm install --frozen-lockfile`.
2. Dựng BE theo [hướng dẫn local](https://github.com/dinhdev-nu/cane-ecommerce-api/blob/main/docs/local-development.md). Với môi trường kiểm tích hợp, dùng DB và dữ liệu thử riêng. Đặt `PUBLIC_ORIGIN` ở BE trùng origin FE.
3. Sao chép [`.env.example`](../.env.example) thành `.env.local`. Đặt `CANE_API_UPSTREAM` bằng origin HTTP(S) tin cậy của BE trước khi chạy `pnpm dev` hoặc `pnpm build` rồi `pnpm start`. Khi đổi upstream của bản production build, build lại.

Local Next.js chỉ rewrite các route được liệt kê trong [`next.config.ts`](../next.config.ts). Trên production, reverse proxy phục vụ `/api/v1` cùng origin. Giá và cấu hình cửa hàng thay đổi qua BE, độc lập với bản build FE.

## Catalog, giỏ hàng và đặt đơn

- Nội dung, ảnh và thứ tự SKU nằm ở FE. Giá và cấu hình cửa hàng đến từ hai query độc lập `/prices` và `/shop`. Các card và giỏ cùng dùng cache giá trong bộ nhớ. Dữ liệu lưu của giỏ chỉ có SKU và số lượng.
- Các tab cùng nguồn cập nhật giỏ khi dữ liệu lưu thay đổi, khi quay lại tab và khi khôi phục trang từ bộ nhớ đệm trình duyệt. Trước lần đặt mới, checkout đối chiếu giỏ với các món đã báo giá. Khi nhận kết quả thành công, chỉ trừ số lượng đã mua khỏi giỏ mới nhất.
- Khi lần đọc giá thất bại hoặc thiếu giá hợp lệ ở một dòng, tổng tạm tính chuyển sang chưa xác định. Khách vẫn có thể chỉnh giỏ. Backend xác nhận lại điều kiện mua, tồn, phí giao và tổng tiền ở bước báo giá và tạo đơn.
- Checkout lấy quote mới từ BE. Khi BE trả `QUOTE_CHANGED`, hiển thị tổng mới và yêu cầu khách xác nhận lại. Khi chưa rõ kết quả gửi đơn, nút thử lại trên cùng trang dùng đúng request và `Idempotency-Key` đang giữ trong bộ nhớ.
- Khi đang gửi đơn, nút đóng, Esc và chạm nền đều bị khóa. Đóng checkout trước khi đặt vẫn giữ bản nháp trong tab. Sau khi tạo đơn thành công, màn kết quả chỉ tồn tại đến khi đóng xong hoặc khách chọn tạo đơn mới. Mở thanh toán từ giỏ lần tiếp theo bắt đầu ở bước nhận hàng với khóa mới được tạo khi khách bấm đặt đơn.
- Trước khi gửi đơn, checkout lưu một cờ xác minh trong `sessionStorage` của tab. Sau khi tải lại với cờ còn hiệu lực, giỏ hàng được khôi phục và checkout hướng dẫn khách kiểm tra email hoặc liên hệ CANE trước khi tiếp tục. Cờ được xóa khi nhận kết quả thành công, nhận lỗi từ chối xác định hoặc khi khách xác nhận đã kiểm tra. Nội dung yêu cầu, dữ liệu người nhận, khóa chống lặp và link riêng chỉ nằm trong bộ nhớ. Yêu cầu mới chỉ được gửi khi khách bấm đặt đơn.
- Trang `/orders/view` nhận token qua fragment `#t=`. FE gửi token bằng `Authorization: Bearer` cho API xem hoặc yêu cầu hủy đơn. Giữ token ngoài query string, browser storage và log. Header riêng của trang được khai báo trong cấu hình Next.js.
- Màn sau đặt hàng và tab Thanh toán dùng chung [BankCard](../src/features/storefront/commerce/bank-card.tsx). Khi đơn đang chờ thanh toán và chưa thu tiền, FE dùng `bankInstructions` của chính đơn để tạo [VietQR chuyển khoản](../src/features/storefront/commerce/bank-transfer.ts) tại trình duyệt. Mã trên màn hình và ảnh PNG tải xuống dùng chung một ảnh. Việc quét hoặc tải mã không thay đổi trạng thái đơn.
- `bankCode` nhận BIN dạng `9704xx` hoặc mã VietinBank (`ICB`, `VietinBank`). Khi thêm mã chữ, đối chiếu BIN với [danh sách ngân hàng](https://www.vietqr.io/api-bank) và bổ sung ca kiểm thử. Nếu không nhận diện được mã ngân hàng hoặc không tạo được ảnh, khách có thể sao chép thông tin để nhập tay. Khi thiếu `bankInstructions`, giao diện hướng dẫn khách liên hệ CANE.
- Contact hiện giữ nội dung nhập và hiển thị bản xem trước. Thông tin điện thoại và Zalo được đọc từ cấu hình cửa hàng công khai.

## Đồng bộ SKU với BE

[`scripts/catalog/catalog-source.json`](../scripts/catalog/catalog-source.json) ghim repository BE, commit đầy đủ và SHA-256 của dữ liệu xuất. Khi đổi SKU hoặc đơn vị bán, xuất lại từ đúng commit BE bằng `scripts/catalog/Export-CatalogContract.ps1` sau khi compile hoặc package. Cập nhật commit và SHA-256 cùng nhau rồi chạy `pnpm check:catalog`.

Lệnh đọc `target/catalog-contract.json` ở repo BE cùng cấp hoặc file chọn bằng `CANE_CATALOG_MANIFEST`. Nó kiểm tập SKU, đơn vị bán và file cutout của từng sản phẩm. Tên hiển thị FE và tên snapshot BE có thể khác theo vai trò. Tra [quyết định về chín SKU và quy cách ly 500 ml có đá](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/evidence/wp02/wp02-01-02-execution.md) trước khi sửa catalog.

CI checkout BE theo commit đã ghim và xuất dữ liệu trực tiếp từ code. Nếu BE là repo riêng tư, checkout cần `CATALOG_SOURCE_TOKEN` có quyền đọc repo đó. Commit BE phải có trên remote trước khi CI của FE dùng pin mới. [Workflow FE](../.github/workflows/frontend-ci.yml)

## Kiểm thử

- Chạy `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm check:catalog` và `pnpm build` với toolchain đã khóa. Khi đổi tài nguyên, chạy thêm [kiểm tra asset](design-assets.md#kiểm-tra-khi-thay-đổi).
- Dùng [hướng dẫn Playwright Storefront](../tests/e2e/storefront/README.md) cho desktop, mobile, môi trường API thật và kiểm tra bộ nhớ. Các ca tích hợp bật `E2E_REAL_API=1` theo điều kiện của từng bộ test.
- Tra kết quả đã ghi tại [hồ sơ WP02](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/evidence/wp02/wp02-execution.md) và [hồ sơ phát hành](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/evidence/wp07/wp07-execution.md).
