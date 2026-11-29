# Bảo trì Admin

Quyền, trạng thái đơn và bố cục gốc nằm trong [thiết kế Dashboard](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/02-dashboard-design.md) và [thiết kế API](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/03-api-design.md) của Cane-MVP. Dùng [tài nguyên thiết kế](design-assets.md) khi thay icon, font hoặc theme.

## Cấu trúc giao diện

- Tra route, root layout và vị trí đặt code trong [tài liệu cấu trúc dự án](project-structure.md#route-và-layout). Chuyển giữa Admin và Storefront là document navigation. Đối soát, biên nhận và hoàn tiền nằm trong Đơn hàng.
- Theme Admin ở `src/styles/admin/theme.css`. Giữ khả năng cuộn của board, bảng và dialog ở viewport hẹp hoặc thấp. Khi sửa form, kiểm bàn phím, Escape, trả focus và khả năng cuộn tới nút xác nhận. Feedback của thao tác trong dialog cần nằm trong dialog để tránh vùng `inert`.

## Phiên, dữ liệu và thao tác ghi

- BE quyết định quyền theo `/api/v1/admin/me` và các kiểm tra quyền tại endpoint. Guard FE hỗ trợ điều hướng. Client dùng cookie cùng origin, CSRF lấy qua `/me` và cache trong bộ nhớ. Khi phiên hết hạn hoặc quyền thay đổi, dọn dữ liệu, form và request cũ. Chỉ gửi lại sau khi người dùng xác nhận thao tác mới.
- Với POST có `Idempotency-Key`, giữ nguyên key và body trong lần thử lại khi chưa rõ kết quả. Dùng GET để đối chiếu trạng thái hiện tại. Sau conflict, đọc lại dữ liệu và lấy xác nhận mới. Với PATCH giá hoặc PUT settings chưa rõ kết quả, đọc lại trước khi quyết định ghi tiếp.
- Lấy chi tiết mới trước thao tác tiền và đối soát. Khi đổi đơn đích, bỏ preview và xác nhận cũ. Xác minh khoản chính qua danh sách thanh toán theo đơn và khớp ID. Khi thiếu hướng dẫn chuyển khoản, giữ trạng thái thiếu dữ liệu.
- Form đặt tồn giữ số lượng tại lúc mở form làm `expectedStockQty`. Refetch nền có thể cập nhật bảng, còn baseline của form thay đổi khi đọc lại và mở form mới. Settings chỉ gửi các khóa được sửa trong `{values: {...}}`, giữ đúng kiểu dữ liệu và giá trị `false`, `0`, `null`.

## Kiểm local

1. Dựng BE local với dữ liệu thử riêng theo [hướng dẫn BE](https://github.com/dinhdev-nu/cane-ecommerce-api/blob/main/docs/local-development.md). Tạo riêng Owner và Operator thử qua CLI staff. Kiểm hai tài khoản còn hoạt động. Đặt `PUBLIC_ORIGIN` trùng origin FE và build/start FE với `CANE_API_UPSTREAM` đã cấu hình.
2. Đặt `E2E_BASE_URL` theo origin thật của FE, ví dụ `http://localhost:3101`, và `E2E_REAL_API=1`. `E2E_ADMIN_INPUTS` trỏ tới JSON riêng ngoài repo gồm `owner`, `operator`, `password`. `E2E_ARTIFACTS_DIR` trỏ tới thư mục riêng ngoài repo. Giữ credential ngoài source, dòng lệnh và report.
3. Chạy `pnpm exec playwright test --project=admin-desktop --project=admin-mobile`. Hai project dùng Chrome headless và tắt trace. Bộ test có ca ghi đơn, tiền, tồn và settings. Chạy với dữ liệu có thể thay đổi và rà các bước phục hồi settings sau lượt kiểm.
4. Ca nhắc của worker chạy riêng trên desktop với `E2E_ADMIN_WORKER=1` và worker đang chạy SMTP capture cùng Telegram mock. Dùng luồng [thông báo thử](https://github.com/dinhdev-nu/cane-ecommerce-api/blob/main/docs/operations.md#thử-thông-báo-cục-bộ).

Các ca có fixture hoặc mô phỏng kết quả transport cần được đọc cùng điều kiện của spec. Bằng chứng local, audit và phạm vi nghiệm thu đã có tại [hồ sơ WP06](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/evidence/wp06/wp06-execution.md) và [hồ sơ phát hành](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/evidence/wp07/wp07-execution.md).
