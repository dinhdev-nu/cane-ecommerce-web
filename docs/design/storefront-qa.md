# CANE storefront — kết quả triển khai và QA

Kiểm tra **10/10/2026**. Hai route `/` và `/products` đã triển khai từ [Landing 259:5](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=259-5) và [Products 470:874](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=470-874). [Implementation map](storefront-implementation-map.md) ghi nguồn section/variant.

## Nguồn và đối chiếu

Theo yêu cầu trực tiếp của người dùng, dùng browser/computer use khi Figma MCP chạm quota. Đọc canvas/panel thiết kế, xuất `.fig` gốc và PNG 1× của đúng hai frame; resolve instance override và thứ tự lớp. Không suy nội dung từ tên layer cũ.

- Snapshot `Untitled (1).fig`, export `2026-10-10T02:26:00.971Z`.
- Baseline Landing 1521 × 10094; Products 1521 × 4852.
- Chrome production `http://127.0.0.1:3001`, desktop 1520 × 1000, DPR 1.
- Chờ font/ảnh trong viewport decode. Chụp từng viewport vì full-page capture có thể bỏ lớp ảnh ngoài viewport dù đã tải.
- Baseline/crop/render nằm ở `%TEMP%/cane-storefront-qa/`, ngoài repo/runtime. Không dùng screenshot làm nền trang.

Windows scale 125% làm yêu cầu 1521 thành `innerWidth=1522`. Đối chiếu tại 1520 dùng hệ số **1520 / 1520.8**; mốc cuộn làm tròn theo 0.8 CSS px. Không tuyên bố pixel-perfect: antialiasing font, raster optimization và mép stroke vector có sai khác nhỏ so với Figma export.

## Bố cục desktop

| Mốc                      |         Figma tại 1520.8 px |          DOM tại 1520 px |
| ------------------------ | --------------------------: | -----------------------: |
| Landing — Our Classics Y |                       673.6 |                 673.2375 |
| Freshly Pressed Y        |                     1935.99 |                1934.9625 |
| Crafted Y                |                     3035.99 |                3034.3750 |
| Pure Goodness Y          |                   3775.1589 |                3773.1501 |
| Take Away Y              |                      4731.8 |                4729.2876 |
| Taste Y                  |                      7981.8 |                7977.5752 |
| Landing document height  |                    10093.28 |                    10088 |
| Products — card đầu Y    |                      1203.8 |                1203.1500 |
| Card width / height      |            460.8534 / 537.6 |      460.6125 / 537.3125 |
| Ba cột X                 | 38.4 / 529.9734 / 1021.5468 | 38.375 / 529.6875 / 1021 |
| Products document height |                     4851.28 |                     4849 |

Các mốc khớp tỷ lệ trong sai số làm tròn CSS. Không cộng chiều cao frame có overlap vào flow. Đã quan sát Hero, Classics, Freshly Pressed, Crafted, Pure Goodness, các địa danh Take Away, Taste và Footer; Products đủ ba hàng theo thứ tự nguồn.

Đã xử lý crop/viewBox fractional, z-index/overlap, chữ cong theo vị trí glyph, outline OUTSIDE của chín vector Hero, bát đường riêng tại Huế, kích thước HOME/PRODUCTS riêng. Panel Hover cream 96%, viền green 20%, blur 12; card radius 30.72.

Rà ảnh so sánh cuối đã bổ sung nhóm badge nhỏ `470:1453`: bốn lớp white 80%/viền ink 20%/blur 12 cùng PNG patty, tomato, lettuce gốc. Header Products dùng lề phải 38.4 và mốc Y 22.82 riêng; Landing dùng lề phải 28.08 và Y 25.37. DOM Products ở 1520 px: HOME X=1259.675/Y=24.4125, MENU X=1373.875/Y=22.8125; badge X=1224.4625/Y=165.0125, cạnh 33.7625.

## Responsive và semantics

| Chiều rộng yêu cầu  | Landing / Products tràn ngang | Cột Products |
| ------------------- | ----------------------------- | -----------: |
| 320                 | Không                         |            1 |
| 375                 | Không                         |            1 |
| 390                 | Không                         |            1 |
| 768                 | Không                         |            2 |
| 1024                | Không                         |            3 |
| 1280                | Không                         |            3 |
| 1521 (thực tế 1522) | Không                         |            3 |
| 1920                | Không                         |            3 |

Kiểm tra lại 320/390 sau chỉnh header/touch target. Tại 320: header control cao 44, nút thêm 44 × 44, chín card, một H1 hiển thị mỗi route. Mobile chuyển sang flow, Take Away thành điểm đến tuần tự; desktop giữ artboard từng section, không scale toàn body.

Có skip link, heading ngữ nghĩa, icon button aria-label, ảnh sản phẩm có alt; décor không nhận click/đọc lặp. Nội dung tĩnh SSR, client boundary ở menu/cart/nút thêm/mắt.

## Hành vi kiểm tra bằng browser

- Menu: Tab từ link cuối quay về Close; Escape đóng/trả focus MENU; cleanup body scroll lock.
- Cart thêm lặp/tăng/giảm/xóa. Giảm số lượng 1 về 0 thành giỏ rỗng. Escape đóng/trả focus floating cart.
- Sáu sản phẩm có giá, mỗi loại một: **6 items, $109.00**. Bottle thêm ba: 9 items, $157.00. Giảm Bottle một/bỏ Tea: 7 items, $120.00. Thêm Cup chưa có giá: 8 items, vẫn $120.00 và có ghi chú chưa tính giá.
- Products → Landing giữ giỏ. Reload khởi tạo lại giỏ rỗng theo phạm vi FE.
- Feedback có thông báo screen reader, tự hết và hủy timer cũ khi thêm lặp. Nguồn: giữ 700 ms → absorb 420 ms → close sau 440 ms.
- Add Hover gold `#E5AC51`, icon xoay 45°, 280 ms INOUT_CUBIC. Card DISSOLVE 150 ms OUT_CUBIC.
- Classics ArrowRight, scrollLeft 0 → 80; đủ chín sản phẩm. Mobile dùng scroll snap.
- Mắt dùng sáu path gốc và ma trận variant; Rest → UpLeft / Center / DownRight, rời vùng về Rest. Reduced motion về Rest, không theo pointer. Transition 120 ms OUT_CUBIC; listener/RAF cleanup.

Lỗi Image/scroll-behavior trong bản dev cũ đã sửa. Production không có lỗi/hydration mới; không thấy ảnh đã tải có `naturalWidth=0` trong DOM có kích thước hiển thị.

## Code, tài nguyên và hiệu năng

- `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`: qua. `/`, `/products`, `/_not-found` prerender static.
- `pnpm test:unit`: bốn test qua — add lặp/bất biến, quantity không hợp lệ/xóa, subtotal/giá null, clear/state độc lập.
- `node scripts/design/check-storefront-assets.mjs`: **56 PNG, 88 SVG, 7 TTF**, hash khớp, không trùng hoặc ngoài manifest.

PNG dùng Next Image với slot/sizes, lazy dưới fold. Hero eager để chữ vector/mắt/brush không xuất hiện muộn hơn ảnh. SVG giữ path/viewBox; mắt tham chiếu SVG Rest hiện có, không thêm bản sao. SVG cây dừa khoảng 17.8 MB không tải vì slot thực tế dùng PNG.

Đo sơ bộ Products production bằng PerformanceObserver, local warm cache, không throttle, 1520 × 1000: **LCP 136 ms, CLS 0**, 45 resource, encoded body khoảng 1.85 MB, bảy font/chín JS. Đo trước thay đổi eager hero; là chẩn đoán local, không phải Lighthouse/cold cache hay kết quả mạng thực tế.

## Giới hạn và phần nối tiếp

- Chưa có frame mobile chính thức: responsive là adaptation desktop.
- Intro `580:2612` / `584:2612` không có trigger prototype nối từ frame trang; chưa chọn intro tự chạy. Asset canvas vẫn giữ nhưng không tải vào route.
- Cup, Raw Cane Sugar, Whole Cane Sugar có `Price — awaiting input`: giữ `priceCents: null`, không suy giá hoặc cộng như giá 0.
- Checkout/API đặt hàng/thanh toán/persist reload là hạng mục nối tiếp. CHECKOUT disabled.
- Social chưa có URL tài khoản chính thức: giữ icon nguồn, chưa tạo link giả.

## Cấu trúc và commits

Page ghép section, CSS riêng; cart state/tính tiền ở feature, mắt ở motion. Taste dùng chung tại `components/storefront/sections/`; địa danh dùng cùng dữ liệu desktop/mobile.

Commit theo phần: nguồn/token → cart logic → CSS Modules/token → stroke vector → shared UI → gaze → Landing → Products → dữ liệu/validator → header/touch → hover/feedback → eager hero → header/badge Products → tài liệu QA/cấu trúc. Cane structure skill và tham chiếu của dự án được version riêng; các skill cục bộ khác vẫn gitignore. Chưa push hoặc publish.
