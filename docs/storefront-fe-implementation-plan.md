# Kế hoạch FE: CANE Landing và Products

Ngày lập và thực hiện: 10/10/2026. Hai route đã triển khai theo các công đoạn dưới đây; kết quả kiểm tra, số đo và giới hạn được ghi trong [storefront QA](design/storefront-qa.md).

Mục tiêu: dựng hai route theo đúng bản Figma đã duyệt, giữ ảnh, SVG, font, bố cục và trạng thái tương tác; code tách theo trách nhiệm để chỉnh từng section và thay dữ liệu sản phẩm thuận tiện.

## Nguồn và hiện trạng

| Route       | Frame chính thức                                                                                                     | Kích thước tham chiếu |
| ----------- | -------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `/`         | [CANE — Landing — Bản chỉnh sửa, 259:5](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=259-5)  | 1520.8 × 10093.28     |
| `/products` | [CANE-products-Bản chỉnh sửa, 470:874](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=470-874) | 1520.8 × 4851.28      |

Component tham chiếu: [Product Card, 493:4421](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=493-4421), [Prototype states, 500:3452](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=500-3452), [Add to cart, 511:11511](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=511-11511), [Cart feedback, 511:11575](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=511-11575).

Repo dùng Next.js 16.4.0, React 19.3.0, TypeScript, Tailwind 4 và pnpm. Đã thay trang mẫu `/`, thêm `/products`, ghép root layout storefront với font local, shell và provider theo cấu trúc tham chiếu.

Bộ nguồn đã dọn có 56 PNG, 88 SVG, 7 file font thuộc 6 family. Đây là tài nguyên của toàn bộ CANE đang hiện trên canvas; hai route chỉ tải phần thực sự sử dụng. Xem [nguồn thiết kế](storefront-design-source.md), [foundations](storefront-foundations.md) và [manifest asset](design/storefront-assets.json). Snapshot `.fig` được xuất ngày 10/10/2026, không tự đồng bộ các thay đổi sau đó.

Đã đối chiếu cấu trúc hai frame bằng bản `.fig` và kiểm tra Products trên giao diện Figma: hero nước mía với chữ SWEET CANE; THE BEST / OUR FINEST CANE PICKS; lưới 9 sản phẩm; Taste the Goodness; Footer. Tên layer cũ như `burger` không đủ để kết luận nội dung ảnh; kiểm tra hình đang render và node đặt ảnh.

**Điều chỉnh nguồn được người dùng cho phép:** Figma MCP chạm hạn mức Starter; người dùng yêu cầu tiếp tục bằng browser/computer use. Đã đọc canvas/panel Figma, xuất `.fig` gốc và baseline PNG 1×, resolve component/override từ snapshot, đối chiếu từng section. Không còn chờ `get_design_context`. Bộ 729 node cũ là số đo chọn lọc, không dùng thay cho toàn cây/override.

## Kết quả các công đoạn

| Công đoạn           | Kết quả                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| 1. Nguồn/mapping    | Chốt đúng hai frame, resolve card, layer order, motion và baseline                          |
| 2. Nền tảng         | Font/token/route và CSS Modules hoạt động, cart state riêng trong provider                  |
| 3. Thành phần chung | Header variant, menu/cart, card, Footer và Taste dùng chung                                 |
| 4. Landing          | Đủ tám section, native artwork/overlap và địa danh                                          |
| 5. Products         | Hero riêng, lưới chín sản phẩm đúng thứ tự/crop                                             |
| 6. FE commerce      | Zustand cart/persist, add/giảm/xóa/empty/subtotal/navigation và checkout concept            |
| 7. Responsive       | Kiểm tra 320–1920 px, không tràn ngang; mobile adaptation                                   |
| 8. Motion           | Hover/gaze/feedback, menu morph, hero blink 3 giây và reduced motion; intro chưa có trigger |
| 9. QA               | Lint/type/build, tám unit test, validator asset và kiểm tra browser qua                     |

Ở lần kiểm ngày 10/10, CSS xử lý hover/feedback/blink và menu morph; gaze/header reveal dùng RAF. Hai intro không nối từ frame trang nên chưa tự chọn/khởi chạy. Ba giá trống giữ `null`; checkout concept đã triển khai đúng bản demo, API commerce là phần nối tiếp. Cart dùng Zustand và persist reload theo yêu cầu cập nhật. Chi tiết và phép đo nằm trong [QA](design/storefront-qa.md).

## Tra khi sửa Landing hoặc Products

- [Ánh xạ section, component và frame](design/storefront-implementation-map.md) để tìm đúng điểm sửa.
- [Nền tảng storefront](storefront-foundations.md) và [nguồn asset, font, token](storefront-design-source.md) để giữ quy tắc bố cục và quyền sử dụng tài nguyên.
- [Kết quả QA ban đầu](design/storefront-qa.md) cho số đo desktop, responsive, tương tác, bàn phím và giới hạn của lượt kiểm.
- [Hướng dẫn storefront dùng API](wp02-storefront.md) và [hồ sơ phát hành](../../cane-mvp/evidence/wp07/wp07-execution.md#wp07-go-live-20261126) cho hành vi sau giai đoạn prototype.

Bản kế hoạch ngày 10/10/2026 có đủ thứ tự chín công đoạn, tiêu chí từng bước và cây module dự kiến. Tra bằng `git show c9b10b2:docs/storefront-fe-implementation-plan.md` trong clone FE hoặc mở file cùng đường dẫn trong ZIP v3.
