# Triển khai motion storefront CANE

Ngày 10/10/2026, nhóm đối chiếu Landing và Products của CANE với trang Menu của CRAV trên Chrome desktop 1536 × 674. Lượt quan sát dùng chuột, cuộn và lấy mẫu transform/opacity để so hành vi. Bảng dưới ghi kết quả triển khai 18 nhóm khác biệt. Màu, font, asset và bố cục theo thiết kế CANE. Chủ dự án để animation tiêu đề/nội dung theo từ hoặc dòng sang lượt sau.

Để tra từng số đo và mức ưu tiên trước sửa, dùng `git show c9b10b2:docs/design/storefront-animation-comparison.md` trong clone FE hoặc tra ZIP v3. [Trang tham chiếu tại thời điểm đối chiếu](https://www.cravburgers.shop/menu)

## Các thay đổi

| Nhóm | Hành vi đã triển khai |
| --- | --- |
| Header | Logo scale 1.05/300ms; PRODUCTS/HOME scale và cuộn chữ 300ms; MENU scale 400ms, chữ cuộn 300ms, viền chuyển màu. CLOSE dùng một label tĩnh. Hamburger chuyển 3 sọc thành X trong 400ms. |
| Dropdown | Scale 0.3 từ góc trên phải; delay 240ms để backdrop xuất hiện trước, mở 550ms với độ vượt khoảng 1.10. Đóng 450ms, phóng nhẹ khoảng 1.12 trước khi co. Link scale 1.05/300ms và chuyển màu. Không stagger từng link. |
| Cart | Scale 0.96/y14 từ góc dưới phải, mở 400ms với độ vượt khoảng 1.006; đóng 300ms. FAB chỉ chuyển màu 150ms. Nút trừ/xóa co 0.9 khi nhấn; CHECKOUT cuộn chữ và chuyển màu. |
| Checkout | Scale 0.9/y36, mở 600ms sau delay 40ms, độ vượt khoảng 1.02; đóng 450ms. X xoay/phóng và có nền/shadow; ô CANE có gradient, viền/chữ chuyển màu và mũi tên góc. ACKNOWLEDGE & CLOSE cuộn chữ. |
| Card | Ảnh zoom 1.054 trong 700ms; PRODUCT INFO fade và trượt lên khoảng 15px trong 400ms. Cả nút Add xoay 115° và scale 1.1 trong 400ms. |
| Toast | Vào bằng fade/dịch ngang/scale 0.9 trong 500ms, giữ 700ms, co về cart trong 420ms. Cleanup sau 2060ms; thêm liên tiếp khởi động lại toast và không bị cleanup cũ xóa mất. |
| SHOP NOW | Dùng path SVG của oval-badge CANE đã duyệt; morph sang pose hover rồi trở lại. Cùng component cho desktop/mobile. MorphSVG tải khi hover/focus đầu tiên. |
| Footer | Link HOME, PRODUCTS, OUR STORY, CONTACT cuộn chữ trong 300ms và chuyển màu CANE. Bản sao chữ chỉ để hiển thị, có aria-hidden. |

Độ vượt và thời gian đo bằng frame chỉ là xấp xỉ. Các tham số easing được chọn theo mức scale đã quan sát; không khẳng định khớp từng frame với CRAV. Endpoint hover X là lựa chọn triển khai CANE dựa trên chuyển động đã quan sát, vì audit chỉ đo được frame giữa animation CRAV.

## Lifecycle và tổ chức code

- `components/storefront/motion/panels/use-panel-motion.ts` điều khiển presentation. Mỗi panel chỉ có một tween đang sở hữu; tween cũ bị hủy trước khi chạy tiếp từ transform hiện tại. `dialog.close()` chỉ chạy khi exit hoàn thành, không dùng timer 240ms cố định.
- `lib/motion/panel-presets.ts` giữ nhịp riêng cho menu/cart/checkout. Không thêm logic animation vào cart store.
- `ui-shell/storefront-ui-provider.tsx` giữ panel active và danh sách panel đang đóng. Scroll lock/inert được giữ đến khi tất cả exit hoàn tất, kể cả chuyển menu/cart liên tiếp.
- `ui/use-storefront-dialog.ts` quản lý Escape, vòng Tab, focus và dismiss khi route thay đổi. Focus không bị panel đang đóng giành lại nếu một panel khác đang mở. Chuyển route bỏ ngay presentation cũ trước khi trang mới vẽ.
- `ui/rolling-label.tsx` dùng CSS; chỉ các phần cần ref/effect là Client Component. Tiêu đề và các section không bị chuyển sang Client Component để thêm animation.
- `motion/buttons/use-blob-morph.ts` tải MorphSVG theo nhu cầu; `lib/motion/shop-blob.ts` lưu geometry. Path gốc lấy từ asset CANE, không thay ảnh/font trong `public/`.
- GSAP callback được scope vào chính context của media query. Thay đổi `prefers-reduced-motion` được xử lý khi trang đang mở; panel reduced motion vào/đóng ngay, chữ giữ một bản và SVG giữ hình gốc.

## Kiểm tra

- `pnpm lint`: qua, không warning/error.
- `pnpm build`: qua compile, TypeScript và prerender Landing/Products với Next 16.4.0.
- `pnpm test:unit`: 8/8 test cart qua.
- `node scripts/design/check-storefront-assets.mjs`: 56 PNG, 88 SVG, 7 font khớp hash; không có asset dư/trùng.
- Chrome production thử nghiệm riêng trên port 3002: desktop 1536 × 674, viewport mobile 390 × 844 và kiểm tra biên ngang 320 × 740. Đây là kiểm tra viewport trên Chrome desktop, chưa phải chứng nhận mọi thiết bị touch.
- Dropdown thu gọn riêng ở viewport ≤ 360px để cả pha overshoot không tràn mép trái; font và màu CANE giữ nguyên, chỉ giảm kích thước chữ/menu cho màn hình hẹp.
- Đo trực tiếp bằng requestAnimationFrame: các pose mở/đóng panel, độ vượt, zoom ảnh, xoay Add, entry/hold/absorb toast và thay đổi path SVG.
- Thử đóng/mở cart lặp lại; menu đóng giữa chừng rồi mở lại; chuyển menu → cart → menu rồi đóng nhanh. Kết thúc không còn native dialog mở, main inert hoặc body overflow lock.
- Escape đóng checkout; Tab từ ACKNOWLEDGE & CLOSE quay về nút X. Đóng checkout trả focus về cart FAB khi control trước đó thuộc cart đã đóng.
- Header đang ẩn giữ ẩn khi mở cart; header nền trong suốt. Không tạo thêm header cho overlay.
- Reduced motion được đổi ngay trong lúc checkout mở và tiếp tục thử menu/cart; panel đóng ngay và không giữ scroll lock. Rolling label không cuộn, bản sao ẩn.
- Test thêm sản phẩm và toast thực hiện trên origin thử nghiệm port 3002; cart được trả lại số lượng ban đầu 7 item, Bottle QTY 2. Không thay dữ liệu cart port 3001 để thử animation.
- Tab mới với bản production cuối: chuyển route qua dropdown, đổi reduced motion trong lúc panel mở, focus SHOP NOW để tải/morph SVG rồi đổi preference để trả path gốc; không ghi nhận console warning/error.

Ảnh kiểm tra được lưu ngoài repo tại `%TEMP%/cane-motion-implementation/`. Ảnh tĩnh xác nhận màu/bố cục/trạng thái; kết luận chuyển động dựa trên thao tác và mẫu frame. Bản kiểm tra cho người dùng chạy tại `http://localhost:3001/` và `/products`.

## Để lượt sau

Reveal tiêu đề và nội dung theo từ/dòng khi vào viewport. Không thêm animation này vào các section trong lượt triển khai hiện tại.

## Điều chỉnh dải Our Classics

Theo phản hồi về kích thước sản phẩm ngày 10/10/2026:

- Desktop: ảnh còn 90% kích thước cũ, tên 31 → 28 đơn vị Figma; khoảng cách tâm sản phẩm 301.76 → 324, nhãn sticker hạ 40 đơn vị để gần ảnh hơn. Giữ asset và màu CANE.
- Mobile: ảnh 260 → 234px, tên 27 → 25px, gap 16 → 28px. Hai bố cục dùng chung dữ liệu chín sản phẩm; section vẫn render trên server.
- `motion/carousel/` giữ component điều khiển và hook GSAP riêng. Dải tự trượt 36px/giây, nối vòng bằng một nhóm hiển thị lặp lại dùng cùng asset. Nhóm lặp có `aria-hidden`; link mobile không tham gia Tab.
- Theo yêu cầu cập nhật: chỉ tự trượt nối vòng liên tục, không có nút dừng/tiếp tục và không có điều kiện pause theo hover, focus, thao tác hay overlay. Dải không đăng ký điều kiện reduced motion; các animation khác vẫn giữ xử lý preference riêng.
- Chrome production: kiểm tra tốc độ khoảng 36px/giây và nối vòng; hover, focus và mở cart không dừng dải. Không ghi nhận warning/error. Viewport 390 × 844 và 320 × 740 không tràn ngang; đây là kiểm tra Chrome desktop, chưa phải thử trên thiết bị touch thật.
- `pnpm lint`, `pnpm build` qua. Ảnh đối chiếu lưu ngoài repo tại `%TEMP%/cane-classics-carousel/`.

## Commit

| Commit | Phần việc |
| --- | --- |
| `e842fcc` | Panel lifecycle, hover/rolling control, footer và toast |
| `8d2851d` | Zoom ảnh, trượt PRODUCT INFO và xoay cả nút Add |
| `5866815` | SVG morph cho SHOP NOW desktop/mobile |

Báo cáo QA và cập nhật ranh giới module trong skill repo được lưu bằng commit tài liệu riêng.
