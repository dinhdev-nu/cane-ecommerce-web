# Bản đồ triển khai storefront

Bản gốc 10/10/2026; bổ sung Contact và màu Freshly Pressed ngày 15/10/2026. Nguồn: file Figma `qXI0HYHbujoHSgxUrLTLq0`, bản `.fig`, component gốc và PNG 1× xuất từ canvas. [QA](storefront-qa.md) ghi kết quả và giới hạn của đợt triển khai gốc.

## Bổ sung Cane-404 — 15/10/2026

Frame `772:2636` (Cane-404, 1536 × 673.6) được đọc từ layer và panel Design trên Chrome, theo xác nhận của người dùng khi Figma MCP hết hạn mức. Không chỉnh file Figma. Sau bản UI tĩnh, bổ sung motion theo yêu cầu ngày 15/10/2026, đối chiếu trực tiếp [Crav 404](https://www.cravburgers.shop/adasd) trên Chrome.

- Nhóm nội dung giữa theo frame; UH-OH dùng Modak 43px, line-height 38.7px, xoay -7°; 404 dùng Mouse Memoirs 230.4px, line-height 195.8px ở 1536px. Stroke CSS desktop 1vw theo Crav, `paint-order: stroke fill`; không nhân đôi viền ngoài. Copy Mouse Memoirs 27.6px, ba dòng; CTA 16.1px, tracking 0.4px, gap 12.3px.
- Giữ màu từ token hiện có: cream `#F6EBD6`, green `#1B5B35`, ink `#163B27`, lime `#D0DF46`. Theo yêu cầu bổ sung, dùng đủ bốn ảnh bay của footer: cup, syrup, sugar-cubes-and-leaves và peeled-cane-segments. Bốn làn 18/38/62/84%, rộng 10/8/11/12vw theo Crav; ảnh mobile nhân scale 1.5 ở ≤768px. Chỉ tween transform/opacity, dừng khi document ẩn hoặc scene ngoài viewport; observer và GSAP context đều cleanup. Reduced motion/không JavaScript dùng bố trí ảnh tĩnh.
- Dùng Header/Menu thật, cursor, intro và curtain chung qua `StorefrontMotionProviders`; normal storefront bổ sung `CartProvider` như trước, 404 không có cart/footer. Nội dung vẫn là Server Component; boundary riêng chỉ điều phối motion. Chữ 404 dùng reveal ký tự có sẵn; copy dùng reveal theo dòng, trễ 0.4s. UH-OH và CTA hiện dưới màn intro như Crav; CTA dùng `RollingLabel` và màu hover theo mẫu. Không đổi nhịp intro của Cane.
- URL không tồn tại trả `app/global-not-found.tsx` với HTTP 404/noindex. Do document này ngoài root layout thường, khi rời 404, curtain tiếp nối sang document đích bằng session marker dùng một lần, có kiểm tra URL/thời hạn và watchdog. Trang đích không chạy intro lần hai. Điều hướng giữa Landing, Products và Contact vẫn giữ router và logic hiện có.
- QA Chrome production: desktop 1536 × 674, mobile 390 × 844, màn hình ngang 844 × 390; MENU/Escape/focus, reduced motion và không JavaScript. URL sai trả 404/noindex, ba trang chính trả 200; 404 → Products qua curtain không lặp intro. Asset check, lint, 71 unit tests và production build đạt.

Đối chiếu animation bổ sung với source JavaScript công khai đang được Crav phục vụ (`0286ehihuc~da.js`):

| Chuyển động | Cane sau đối chiếu |
| --- | --- |
| 404 bật từng ký tự | Random Y 18–40px, xoay ±16°, origin 50% 90%; 0.72s, stagger 0.055s, `back.out(2.35)`, trigger `top 92%`. Tham số opt-in của reveal chung chỉ bật ở 404. |
| Copy theo dòng | Trễ 0.4s, 1.4s/dòng, stagger 0.15s, `power4.out`, mask từ Y 100%. |
| Tung ảnh desktop | Rest 18vh, apex 40–70vh, lên 0.85–1.2s, rơi bằng 1.12–1.45 lần nhịp lên; xoay 220–520°, nghỉ 0.2–0.8s, stagger đầu 0.42s. |
| Tung ảnh ≤768px | Rest 8vh, apex 16–26vh, lên 0.65–0.9s, rơi bằng 1.05–1.18 lần nhịp lên; xoay 80–180°, nghỉ 0.1–0.35s, stagger đầu 0.28s. |
| Lặp và easing | Lấy lại cả nhịp và quỹ đạo sau mỗi lượt; Y lên/rơi `power2.out/in`, X `sine.inOut`, xoay `none`, hiện 0.16s và ẩn 0.22s. Chỉ giữ tối đa bốn timeline/wait đang hoạt động để tránh giữ lịch sử vòng lặp. |

Intro, Header/Menu và chuyển trang tiếp tục dùng bản chung của Cane; không đổi timing intro hoặc motion của footer. Khác biệt có chủ đích với Crav: nội dung/màu/ảnh Cane, breakpoint bố cục chung 1025px và bản tĩnh đầy đủ khi reduced motion.

QA lượt bổ sung: đủ bốn ảnh tải trên production; đo 10 giây ở tab đang hiện xác nhận từng ảnh có nhiều lượt tung với nhịp/độ cao thay đổi. Kiểm tra scale 1.5 tại 768px và scale 1 phía trên mốc này; mobile 390 × 844 không tràn ngang. Bật reduced motion giữa vòng chạy trả cả bốn ảnh về bố trí tĩnh, xóa pose inline và đặt ảnh khúc mía dưới nhóm CTA. Hover chữ CTA khớp Crav ở 300ms, `cubic-bezier(0.4, 0, 0.2, 1)`.

## Bổ sung Contact — 15/10/2026

Frame `691:2813` (Cane-Contact, 1520.8 × 2841.08) được đọc trong Chrome đã đăng nhập và bản local copy mới tải bằng menu Figma. MCP vẫn chạm hạn mức Starter; dùng browser theo yêu cầu người dùng. Không dùng frame backup hay các lớp popup/cursor ẩn từ trang mẫu.

- Hero `713:2747`: xanh đặc `#1B5B35`, 1520.8 × 729.6; heading Mouse Memoirs 138.2px, kicker Modak 43px, form 476.16px. Desktop giữ tối thiểu chiều cao viewport, mobile dùng nội dung tự giãn.
- Viền trắng SAY HELLO dùng `-webkit-text-stroke: 1vw white` trên cả desktop/mobile, theo CSS thực tế `.text-stroke-180` của Crav; không nhân đôi stroke ngoài của Figma hay tăng riêng trên mobile.
- Mascot mía `743:2638`, ly nước `743:2640`: ảnh gốc 1312 × 1199 từ local copy, WebP lossless; Next xử lý kích thước responsive. Giữ nguyên hình, không crop đầu/chân. Hai ảnh ẩn và không tải dưới breakpoint 769px theo bố trí Contact của Crav.
- Sóng `720:2660` xuất SVG trực tiếp bằng Figma UI, giữ path/clip/màu. Wrapper co giãn theo scroll; reduced motion bỏ tween. Hero sở hữu sóng xanh nên Taste không thêm sóng vàng. Mascot dùng reveal/hover hiện có, bỏ peel theo scroll để không che minh họa đầu trang.
- Header, footer, Taste và curtain dùng thành phần Cane hiện có; menu/footer liên kết `/contact`. Form chỉ có UI và native validation theo xác nhận người dùng: chưa API/email; submit không gửi, không xóa nội dung hay báo thành công giả.
- Đối chiếu trực tiếp `https://www.cravburgers.shop/contact`: form giữa, tiêu đề hai dòng, kicker nghiêng, mascot hai bên và ẩn ở ≤768px, input trong suốt, CTA pill. Nội dung, màu và minh họa lấy từ Cane Figma.

Landing section 03 mới `710:3622`, vector `710:3624`: đổi gradient Freshly Pressed thành xanh đặc `#1B5B35` ở SVG, motion registry và phần nối mobile. Sóng Crafted `259:102` vẫn `#005634`; giữ hình học, thứ tự và chiều cao section hiện tại. Các node dưới đây ngoài Freshly Pressed là provenance của bản gốc.

Figma MCP trả lỗi hạn mức Starter. Ngày 10/10/2026, người dùng yêu cầu dùng browser/computer use để tiếp tục. Nguồn triển khai được thay bằng canvas Figma đọc qua browser, bản `.fig` gốc và PNG 1× xuất từ đúng hai frame. Các số đo local được đối chiếu với panel thiết kế và baseline; không còn chờ MCP. Kế hoạch đầy đủ vẫn ở [storefront-fe-implementation-plan.md](../storefront-fe-implementation-plan.md).

## Frame và section

| Route / section    | Node       | Kích thước frame  | Mốc Y trong trang |
| ------------------ | ---------- | ----------------- | ----------------- |
| Landing            | `259:5`    | 1520.8 × 10093.28 | 0                 |
| Hero               | `259:7`    | 1520.8 × 673.6    | 36                |
| Our Classics       | `259:219`  | 1520.8 × 1492.79  | 673.6             |
| Freshly Pressed    | `710:3622` | 1520.8 × 1235     | 1935.99           |
| Crafted from Cane  | `259:99`   | 1520.8 × 797      | 3035.99           |
| Pure Goodness      | `259:249`  | 1444 × 910.8223   | 3775.1589         |
| Take Away          | `259:107`  | 1520.8 × 3250     | 4731.7998         |
| Taste the Goodness | `259:156`  | 1520.8 × 1111.48  | 7981.8008         |
| Footer             | `259:185`  | 1520.8 × 1000     | 9093.28125        |
| Products           | `470:874`  | 1520.8 × 4851.28  | 0                 |
| Products hero      | `470:876`  | 1520.8 × 673.6    | 0                 |
| Catalog            | `470:953`  | 1520.8 × 2273.55  | 665.92            |
| Taste the Goodness | `470:1677` | 1520.8 × 1111.48  | 2739.7998         |
| Footer             | `470:1712` | 1520.8 × 1000     | 3851.2798         |

Một số frame và phần tử vượt ra ngoài parent; khi dựng flow phải giữ các vùng overlap, crop và z-index. Pure Goodness có X=38.4004. Foreground mía của Freshly Pressed là sibling `375:565`, không nằm trong chính frame `259:41`.

## Lưới Products và component Card

Lưới `470:962` rộng 1444, X=38.4 trong catalog, Y=476.44. Ba cột có mốc X=0 / 491.5734 / 983.1467. Mỗi card thật rộng khoảng 460.8534, cao 537.6; cách hàng 568.32, tương ứng khoảng trống 30.72.

Các frame bọc card cao 599.04 có padding trên 61.44. Instance thật lấy nội dung từ symbol trong component set `493:4421`. Tính layout theo hình nhìn thấy và override của instance; thứ tự native node không phải thứ tự mảng hiển thị.

| Thứ tự | Sản phẩm            | Wrapper trong Products | Default / Hover         | Giá trong nguồn |
| ------ | ------------------- | ---------------------- | ----------------------- | --------------- |
| 1      | Cane Juice · Bottle | `470:963`              | `493:3515` / `493:3516` | $16             |
| 2      | Cane Juice · Cup    | `470:1606`             | `493:3628` / `493:3629` | Để trống        |
| 3      | Cane Tea            | `470:1105`             | `493:3741` / `493:3742` | $21             |
| 4      | Cane Candy          | `470:1176`             | `493:3854` / `493:3855` | $15             |
| 5      | Cane Syrup          | `470:1247`             | `493:3967` / `493:3968` | $19             |
| 6      | Cane Molasses       | `470:1318`             | `493:4080` / `493:4081` | $20             |
| 7      | Raw Cane Sugar      | `470:1464`             | `493:4193` / `493:4194` | Để trống        |
| 8      | Whole Cane Sugar    | `470:1535`             | `493:4306` / `493:4307` | Để trống        |
| 9      | Cane Vinegar        | `470:1034`             | `493:4419` / `493:4420` | $18             |

Ba node giá trống mang tên `Price — awaiting input`: `493:3558`, `493:4123`, `493:4236`. Giữ `priceCents: null`; không đưa chúng vào subtotal như sản phẩm có giá 0. Sáu sản phẩm có giá, mỗi sản phẩm số lượng 1, khớp cart prototype **$109.00**.

Card chai mặc định có nền trắng, radius 30.72. Checker gồm các rectangle gốc: ô 38.4042 × 46.08, màu #1b5b35; cả dải bắt đầu Y=222.7305, cao 92.15. Đây là primitive hình học trong Figma, không phải ảnh sản phẩm.

Slot ảnh `493:3440` dùng PNG xóa nền, `imageScaleMode: FIT`, khung 384 × 365.59. Khung ngoài của ảnh bắt đầu X=30.72, Y=76.8; cần cộng thêm transform của các parent khi tính vị trí cuối. Dòng tên/giá bắt đầu X=30.72, Y=442.39.

Hover đổi sang symbol riêng: ảnh 404.74 × 385.33, xuất hiện khối Product Info có nền cream opacity 0.96 và background blur 12. Bản Default có khối này opacity 0. Transition của instance: ON_HOVER/MOUSE_LEAVE → DISSOLVE 150 ms → OUT_CUBIC. Radius và các thuộc tính khác của Hover phải lấy từ chính variant; không suy từ Default.

## Asset và baseline

- Cập nhật 11/10/2026 theo yêu cầu người dùng: bỏ mặt cười và toàn bộ cụm badge nguyên liệu ở Products hero trên desktop/mobile; đã xóa 4 PNG tương ứng, alias, manifest entry, dữ liệu và CSS badge. Ảnh Figma/baseline cũ vẫn là nguồn lịch sử trước thay đổi này.
- Các ảnh, SVG và font runtime tiếp tục dùng alias/bộ nguồn hiện có trong `public/`; không thêm screenshot vào runtime.
- Ảnh Products 1× mới xuất: 1521 × 4852. Ảnh Landing 1× mới xuất: 1521 × 10094. Lưu tại thư mục QA tạm ngoài repo: `%TEMP%/cane-storefront-qa/figma-products.png` và `figma-landing.png`.
- Ảnh crop QA được tạo từ hai baseline trên, phục vụ quan sát theo section; không phải asset triển khai.
- Products hero: ảnh ở `470:877`, décor ở `470:879`, tiêu đề `470:881`, sóng `470:883`. Các tên layer kế thừa như `burger` cần đối chiếu hình thật.
- Sibling `470:1453` có bốn badge tròn chồng tại X=1225.11/Y=165.11, cạnh 33.79; dùng PNG patty/tomato/lettuce, white 80%, viền ink 20% INSIDE 1 và blur 12. Nhóm này nằm ngoài Page content, vẫn hiển thị trong hero Products và đã được ghép vào code. Các curve khác ở `470:1446` có path cao 0 tại trạng thái trang hiện tại.
- Manifest 729 node là subset số đo. Instance `493:4433` trỏ tới symbol `493:3515`; ảnh/crop/variant cần resolve từ component, không chỉ duyệt descendants trực tiếp của frame Products.

## Code đã triển khai

- Catalog type/fixture: `src/features/storefront/catalog/`.
- Factory Zustand, validation dữ liệu persist và reducer thuần: `src/features/storefront/cart/store.ts`; tính tổng ở `utils.ts`.
- Cart/UI provider ở feature, ghép tại `src/providers/storefront/` và root layout.
- Lifecycle/focus dialog ở `components/storefront/ui/use-storefront-dialog.ts`; khóa scroll/inert nội dung ở `src/hooks/`. Native `dialog.show()` giữ nút MENU/cart ngoài panel thao tác được; checkout khóa các nút shell. Backdrop dùng chung, các panel không thay trang dưới.
- Checkout concept ở `features/storefront/checkout/components/`; copy/geometry từ `500:6038`, không xử lý đặt hàng/thanh toán.
- Unit test: `tests/unit/storefront/cart.test.mjs`, chạy bằng `pnpm test:unit`. Bao phủ add lặp, bất biến state, quantity không hợp lệ, xóa/clear, subtotal $109 và sản phẩm chưa có giá.

Landing riêng ở `src/app/(storefront)/_components/`; Products ở `products/_components/`; shared Taste ở `src/components/storefront/sections/`; shell ở `components/storefront/layout/`; card/cart ở feature; mắt ở `components/storefront/motion/eyes/`. Scene dùng alias asset, box/matrix và typography của layer, không screenshot nền. Địa danh dùng chung dữ liệu desktop/mobile.

Đã kiểm tra hai route, slot, overlap, responsive và tương tác; cart giữ qua reload, hero blink lặp 3 giây, header hiện khi cuộn lên. API đặt hàng/thanh toán, giá còn trống và trigger intro là phần nối tiếp; xem [QA](storefront-qa.md).

## Kết quả rà token trước khi dựng UI

18 tham chiếu token hiện trỏ vào layer ẩn/opacity 0. Một số là kiểu cũ, một số vẫn có kiểu tương ứng ở variant Hover. Chưa áp chúng đồng loạt vào component.

| Token hiện tại / nguồn            | Hiện trạng                  | Nguồn cần dùng khi triển khai                              |
| --------------------------------- | --------------------------- | ---------------------------------------------------------- |
| `color.card-glass`, `493:4351`    | White opacity 0.85 ở lớp ẩn | Info panel Hover `493:4389`: cream #f6ebd6 opacity 0.96    |
| `color.border-subtle`, `493:4351` | Ink opacity 0.10 ở lớp ẩn   | Info panel Hover `493:4389`: green #1b5b35 opacity 0.20    |
| `radius.card`, `493:4351`         | 18.43 của panel cũ          | Card Default `493:4419`: 30.72; Hover lấy thuộc tính riêng |
| `effect.card-blur`, `493:4351`    | 12 ở lớp ẩn                 | Info panel Hover `493:4389` vẫn là 12                      |

Đã đổi runtime token của panel/card đúng nguồn ở bảng trên: cream 96%, green 20%, radius card 30.72, blur radius 12 của Figma ánh xạ sang CSS sigma 6 theo ảnh prototype. Spacing/radius control còn lại dùng đúng slot hiện tại; không áp đồng loạt token layer ẩn. Nút Add Hover gold, xoay icon 45°/280 ms; feedback giữ 700 → absorb 420 → close 440 ms.

- 11/10/2026: theo yêu cầu tiếp theo, khôi phục riêng mặt cười Products từ node `470:879` và đổi headline thành `FRESH SIPS. / SWEET BITES.` trên desktop/mobile; giữ font Mouse Memoirs và màu CANE.
