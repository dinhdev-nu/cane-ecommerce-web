# Đối chiếu animation CANE với CRAV

Ngày kiểm tra: 10/10/2026. Tham chiếu: https://www.cravburgers.shop/menu.

Cập nhật sau audit: 18 nhóm motion bên dưới đã được triển khai trong [báo cáo triển khai](storefront-motion-implementation.md). Animation tiêu đề/nội dung theo từ/dòng được người dùng để sang lượt sau. Bảng dưới giữ nguyên làm hồ sơ trạng thái trước khi sửa.

Kiểm tra trực tiếp bằng Chrome ở viewport desktop 1536 × 674, CANE production `http://localhost:3001/` và `/products`. Quan sát hover/click/scroll, computed CSS và lấy mẫu transform/opacity bằng requestAnimationFrame. Các thời gian đo frame là xấp xỉ, phụ thuộc thời điểm click và tốc độ render; thời gian CSS ghi rõ lấy từ stylesheet đang áp dụng.

Lượt này chỉ commit các sửa đổi đã hoàn tất ở các lượt trước và lập báo cáo; chưa triển khai thêm animation theo CRAV. Font, màu, bố cục và asset vẫn theo Figma CANE đã duyệt. Bảng dưới ghi khác biệt chuyển động, không coi màu thương hiệu khác nhau là lỗi.

## Các hiệu ứng còn khác

| Thành phần CANE | Quan sát trên CRAV | CANE hiện tại | Mức ưu tiên |
| --- | --- | --- | --- |
| Logo header | Hover scale 1.05, CSS 300ms. | Logo đứng yên. | Vừa |
| Nút PRODUCTS/HOME | Scale 1.05 và chữ cuộn lên; màu chuyển mượt, CSS 300ms. | Đổi màu tức thì; chưa có scale/cuộn chữ. | Cao |
| Hover MENU/CLOSE | Scale 1.05 (400ms), chữ cuộn (300ms), viền chuyển mượt. | Đổi nền tức thì; chưa có scale/cuộn chữ/transition viền. | Cao |
| Mở/đóng dropdown | Scale 0.3 → 1 từ góc trên phải, vượt nhẹ khoảng 1.1 rồi ổn định; khi đóng phóng nhẹ trước khi co về 0.3. | Fade + translateY 8px, 240ms; không scale/nảy. | Cao |
| Hover link trong dropdown | Đổi màu và scale 1.05, CSS 300ms. | Chỉ đổi màu tức thì. | Vừa |
| Mở/đóng cart | Từ scale 0.96, translateY 14px; origin góc dưới phải, nảy nhẹ; ổn định trong khoảng 450ms khi mở. | Dùng cùng fade/translateY 8px, 240ms của dropdown. | Cao |
| Nút trừ/xóa trong cart | Hover chuyển màu; nhấn co scale 0.9, CSS 100ms. | Màu hover đổi ngay; chưa có phản hồi co khi nhấn. | Vừa |
| Nút CHECKOUT trong cart | Chữ cuộn 300ms và màu chuyển mượt. | Chỉ đổi màu tức thì. | Cao |
| Mở/đóng checkout modal | Scale 0.9 + translateY 36px → 1/0, nảy khoảng 1.02; mở ổn định khoảng 650ms, đóng khoảng 450ms. | Fade + translateY 8px, 240ms giống hai panel còn lại. | Cao |
| Nút X của checkout | Xoay/phóng to và nền chuyển khi hover. | Chưa có hover motion. | Vừa |
| Ô thương hiệu trong checkout | Gradient, màu chữ, viền và icon góc xuất hiện khi hover. | Ô CANE đứng yên. | Thấp |
| ACKNOWLEDGE & CLOSE | Chữ cuộn và màu chuyển, CSS 300ms. | Chỉ đổi màu tức thì. | Vừa |
| Ảnh trong card | Zoom 1.054, CSS 700ms. | Cùng scale 1.054 nhưng 150ms, cảm giác nhanh hơn rõ rệt. | Vừa |
| Bảng PRODUCT INFO | Fade + trượt lên khoảng 15px, CSS 400ms với easing có độ vượt nhẹ. | Chỉ fade 150ms; không trượt. | Vừa |
| Nút Add | Cả nút xoay 115° và scale 1.1, CSS 400ms. | Chỉ icon xoay 45°, 280ms; cả nút không phóng to. | Vừa |
| Toast Added to Cart | Có transition xuất hiện: fade, dịch ngang, scale 0.9 → 1, CSS 500ms. | Xuất hiện ngay rồi chạy animation co về cart trong 1.12s; chưa có pha vào riêng. | Vừa |
| SHOP NOW tương ứng Order Now | Đường SVG blob biến dạng khi hover. Đã quan sát thuộc tính `d` đổi giữa hai hình. | Background SVG tĩnh; cả nút xoay −3° và tăng sáng trong 150ms. | Vừa |
| Link footer | Cuộn chữ 300ms và chuyển màu. | Desktop chỉ gạch chân khi hover. | Thấp |
| Tiêu đề/nội dung khi vào viewport | Tiêu đề bung theo từng từ, một số đoạn/link reveal qua mask theo dòng. | Tiêu đề và các section tương ứng hiện tĩnh. | Vừa |

Các panel CRAV có chuyển động khác nhau. Không nên gom chúng vào một preset scale chung nếu muốn tái hiện đúng nhịp của trang tham khảo. Backdrop CRAV fade trước khi dropdown bắt đầu phóng; CANE hiện cho backdrop và panel fade cùng lúc. Blur backdrop hai bên đều cố định trong pha fade, không quan sát thấy tween blur.

Không quan sát thấy stagger riêng cho từng link dropdown: transform/opacity của các link giữ nguyên trong lúc panel scale. Chưa có cơ sở để thêm stagger chỉ vì panel nhìn có độ nảy.

## Những phần hiện đã khớp về hành vi

- Header CANE chỉ có một instance cho mỗi route, nền trong suốt. Cuộn xuống ẩn, cuộn lên hiện lại khi còn giữa trang.
- Mở cart khi header ẩn giữ header ẩn; mở khi đang hiện giữ trạng thái hiện. Đã thử lại trên Products ở scrollY 900 rồi cuộn lên đến 740.
- Hamburger CANE đã có chuyển 3 sọc → X; cần phối nhịp với dropdown nếu triển khai motion CRAV sau này.
- Hover nút cart nổi hai bên đều chuyển màu. Không quan sát thấy scale/xoay icon trên nút cart CRAV; không đánh dấu CANE thiếu các hiệu ứng này.
- Ảnh card hai bên dùng cùng mức zoom 1.054; khác biệt nằm ở thời gian/easing.

## File CANE liên quan khi triển khai sau này

| Trách nhiệm | File |
| --- | --- |
| Header, hamburger, hover nút | `src/components/storefront/layout/site-header.module.css`, `menu-toggle.tsx` |
| Ẩn/hiện theo scroll | `src/components/storefront/layout/use-header-reveal.ts` |
| Menu và backdrop | `src/components/storefront/layout/menu-overlay.module.css`, `overlay-backdrop.module.css` |
| Lifecycle panel/focus/đóng sau animation | `src/components/storefront/ui/use-storefront-dialog.ts`, `storefront-dialog.tsx` |
| Transition dialog dùng chung | `src/styles/storefront/globals.css` |
| Cart, nút cart, toast | `src/features/storefront/cart/components/cart.module.css` |
| Checkout | `src/features/storefront/checkout/components/checkout-dialog.module.css` |
| Card và Add | `src/features/storefront/catalog/components/product-card.module.css` |
| CTA blob | `src/components/storefront/ui/shop-link.tsx`, `shop-link.module.css` |
| Footer | `src/components/storefront/layout/site-footer.module.css` |
| Motion có scope riêng | `src/components/storefront/motion/` |

Thứ tự đề xuất: header hover → motion riêng cho menu/cart/checkout và phối backdrop → các nút trong panel → card/Add/toast → CTA, footer và reveal section. Lifecycle dialog, focus trap, Escape, reduced motion và việc giữ nguyên trang nền cần được giữ đúng trong mỗi bước.

## Kiểm tra và phạm vi

- Tám unit test cart qua trong lượt commit. Lint và production build/TypeScript đã qua sau các sửa đổi code ở lượt trước; lượt này không đổi source ứng dụng.
- Cart CANE giữ nguyên 7 sản phẩm; không bấm thêm/trừ/xóa sản phẩm CANE trong audit. Một sản phẩm demo thêm trên CRAV để mở checkout đã được xóa, cart CRAV trở về 0.
- Kết thúc kiểm tra CANE ở Landing, scrollY 0, không có panel mở và không có console warning/error được ghi nhận.
- Screenshot checkout hai trang được lưu ngoài repo tại `%TEMP%/cane-motion-audit/`. Ảnh tĩnh dùng xác nhận trạng thái panel; các kết luận motion dựa trên thao tác trực tiếp và mẫu CSS/frame.
- Audit này xác nhận desktop bằng chuột. Chưa đo toàn bộ biến thể mobile/touch, mọi breakpoint, reduced-motion hay timing chuyển route. Các hiệu ứng cursor đặc thù CRAV chưa có thành phần tương ứng trong CANE nên không đưa vào danh sách sửa.

## Các commit code đã tách

| Commit | Phần việc |
| --- | --- |
| `a734ace` | Cart Zustand, persist/khôi phục dữ liệu và test |
| `808cb5e` | Header dùng chung, overlay/focus, menu/cart/checkout và scroll |
| `0c6e70e` | Blink banner lặp mỗi 3 giây và artwork mobile |
| `20af5ef` | Chi tiết hover catalog, blur và bỏ gạch chân SHOP NOW |
| `66307fd` | Kích thước tải ảnh theo layout responsive |
| `457e79d` | Link icon social tới trang chủ nền tảng |

Tài liệu QA, cấu trúc và báo cáo này được gom vào commit tài liệu riêng tiếp theo. Các commit trên là sửa đổi đã hoàn tất trước audit animation này.
