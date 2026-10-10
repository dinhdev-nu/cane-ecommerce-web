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

CSS xử lý hover/feedback/blink và menu morph; gaze/header reveal dùng RAF. Hai intro không nối từ frame trang nên chưa tự chọn/khởi chạy. Ba giá trống giữ `null`; checkout concept đã triển khai đúng bản demo, API commerce là phần nối tiếp. Cart dùng Zustand và persist reload theo yêu cầu cập nhật. Chi tiết và phép đo nằm trong [QA](design/storefront-qa.md).

## Thứ tự triển khai

Luồng công việc: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9. Đối chiếu hình ảnh và kiểm tra hoạt động ngay trong từng công đoạn; công đoạn 9 kiểm tra tổng thể hai route.

### 1. Chốt bản đồ thiết kế và tài nguyên theo từng section

**Công việc**

- Lấy context và screenshot cho hai frame, rồi chia theo section/component khi response quá lớn hoặc thiếu chi tiết. Nếu có Code Connect, dùng component được map tại đúng node.
- Lập bảng gọn: node Figma → component → alias asset → vị trí/crop/mask → variant. Ghi font, weight, size, line-height, letter-spacing, màu/gradient, padding/gap, radius, stroke alignment, shadow và thứ tự lớp.
- Resolve override của các instance Product Card đang đặt trong Products. So sánh card thực tế với component set Default/Hover; xác định chính xác những phần nào đang hiện.
- Kiểm tra token hiện có với layer đang hiển thị. Ví dụ node `493:4351` của chrome card cũ đang ẩn: các token radius/viền/padding tham chiếu node này cần xác minh trước khi áp vào card hiện tại.
- Ghi mốc đầu section, vùng overlap, vùng clip và vị trí foreground. Đo hình thực tế theo trục Y; thứ tự layer trong danh sách có thể khác thứ tự đọc trên trang.
- Chuẩn bị ảnh tham chiếu 1× cho các section/trạng thái cần kiểm tra, đặt trong bộ QA ngoài `public/`. Chỉ lưu các baseline cần dùng, tránh nhập lại cache hoặc xuất dư asset.

**Đầu ra:** bảng mapping và số đo đủ để triển khai từng phần; danh sách variant/interaction đã đọc; baseline dùng đối chiếu.

**Điều kiện hoàn tất:** mỗi phần tử nhìn thấy đều có nguồn, slot và cách render xác định; các chỗ thiếu context được giải quyết trước khi viết phần UI tương ứng.

### 2. Hoàn thiện nền tảng và ranh giới module

**Công việc**

- Giữ root layout `(storefront)` hiện có; thay trang mẫu và thêm `/products` đúng route group.
- Rà/supplement `design-tokens.json`, sinh lại `tokens.css` bằng script hiện có. Token chung mô tả nền tảng; số đo riêng của một section ở CSS Module của section đó.
- Giữ 6 family đúng Figma: Mouse Memoirs, Modak, Barlow Condensed 700/800, Lilita One, Chewy, Caveat Brush. Kiểm tra glyph tiếng Việt và fallback với bản render Figma; không tự hợp nhất các font vì hình dáng gần nhau.
- CSS Modules cho bố cục/đồ họa riêng; globals chỉ giữ reset, font, token và base. Tailwind dùng cho utility đơn giản khi giúp code rõ hơn.
- Chuẩn bị type sản phẩm và dữ liệu fixture có tên/nhãn/thứ tự theo Figma. Giá, đơn vị tiền, dung tích và nội dung chưa có nguồn cần được ghi rõ trước khi dùng làm dữ liệu commerce.
- Page và phần nội dung tĩnh dùng Server Components; client boundary đặt tại menu, cart, nút thêm, tương tác card và motion. Chỉ truyền các trường client cần sử dụng.

**Đầu ra:** hai route hợp lệ, nền typography/token đúng nguồn, cấu trúc module và dữ liệu thống nhất.

**Điều kiện hoàn tất:** font không lỗi; route/layout hoạt động; build/type check và lint qua; không có hydration mismatch.

### 3. Dựng thành phần chung và một card mẫu

**Công việc**

- Header có variant Landing/Products: nhãn PRODUCTS ở Landing, HOME ở Products; đo riêng màu, viền, vị trí và trạng thái nút theo từng frame.
- Tạo button, outlined heading, dialog và quantity control đúng thiết kế khi bắt đầu có nơi sử dụng; dùng icon SVG gốc.
- Dựng một Product Card đầy đủ ảnh, nền/trang trí, tên, nhãn, giá nếu có nguồn, nút thêm và Default/Hover. So sánh card đặt trong Products với component set.
- Tách phần trình bày card khỏi thao tác thêm giỏ. Card có thể render nội dung tĩnh phía server và chứa một nút client nhỏ; nếu card cần state riêng, client boundary chỉ bao quanh card đó.
- Chuẩn bị Footer và Taste the Goodness dùng chung khi slot/layer giữa hai frame khớp; khác biệt được biểu diễn bằng prop/variant cụ thể.
- Our Classics có cách trình bày riêng: dùng chung dữ liệu/ảnh phù hợp, giữ bố cục và sticker của section.

**Đầu ra:** bộ thành phần đã kiểm tra trên các slot thật; một card chuẩn làm mẫu cho tám card còn lại.

**Điều kiện hoàn tất:** kích thước, crop, typography, outline, radius và hover của card mẫu khớp; thành phần dùng chung không làm mất khác biệt giữa hai màn.

### 4. Dựng Landing theo từng cụm

| Thứ tự | Section / node               | Phần cần kiểm tra kỹ                                                            |
| ------ | ---------------------------- | ------------------------------------------------------------------------------- |
| 1      | Hero `259:7`                 | 9 chữ vector SWEET CANE, ảnh bộ ba `282:4`, mắt/lông mày, mô tả và đồ trang trí |
| 2      | Our Classics `259:219`       | Tiêu đề, ảnh/sticker, vị trí sản phẩm, nút SHOP NOW, sóng nối section           |
| 3      | Freshly Pressed `259:41`     | Mascot, tay/mắt, ribbon, mía foreground `375:565` và thứ tự lớp                 |
| 4      | Crafted from Cane `259:99`   | Ảnh ép mía `259:100`, mask/crop, đường cong trên/dưới                           |
| 5      | Pure Goodness `259:249`      | Các dòng chữ lớn, mía tím/quất, khoảng trống và ảnh chen vào chữ                |
| 6      | Take Away `259:107`          | Bố cục dài, tuyến đường, các địa danh, máy bay, cây và décor                    |
| 7      | Taste the Goodness `259:156` | Ảnh lifestyle, sticker chữ, CTA và sóng nối Footer                              |
| 8      | Footer `259:185`             | Chữ CANE lớn, cây/sản phẩm, link, copyright và social                           |

Dựng bản tĩnh trước. Chia Take Away thành nhóm nội dung/đồ họa có trách nhiệm rõ ràng vì section cao 3250 px ở bản desktop. Sau mỗi cụm, chụp và overlay với baseline trước khi chuyển tiếp.

Các frame có overlap: Our Classics bắt đầu Y=673.6; Freshly Pressed Y=1935.99; Crafted Y=3035.99; Pure Goodness Y=3775.16; Take Away Y=4731.8; Taste Y=7981.8; Footer Y=9093.28125. Dùng các mốc này để kiểm tra bố cục tại chiều rộng thiết kế. Chiều cao frame và chiều cao chiếm chỗ trong document flow cần được phân biệt khi dựng sóng/foreground.

**Đầu ra:** Landing desktop đủ tám section và các lớp trang trí đúng nguồn.

**Điều kiện hoàn tất:** đúng nội dung/thứ tự, ảnh và lớp overlap; các mốc chuyển section đúng; heading xuống dòng và crop khớp baseline.

### 5. Dựng Products từ các thành phần đã chuẩn hóa

**Công việc**

- Hero riêng `470:876`: ảnh tại `470:877`, décor tại `470:879`, text SWEET CANE `470:881`, sóng `470:883`. Header có đúng variant của Products.
- Vùng catalog `470:953`: THE BEST, OUR FINEST CANE PICKS, nhãn 9 ITEMS và lưới 3 cột ở desktop.
- Giữ thứ tự nhìn thấy: hàng 1 chai nước mía / ly nước mía / trà mía; hàng 2 kẹo / syrup / mật mía; hàng 3 đường mía thô / đường mía nguyên chất / giấm mía. Sắp theo vị trí thiết kế, không lấy thứ tự node thô làm thứ tự mảng.
- Dùng Product Card đã kiểm tra ở công đoạn 3; rà crop, scale và variant cho từng sản phẩm. Dùng đúng PNG hoặc SVG của slot; bộ SVG Light và bộ PNG chụp sản phẩm có hình khác nhau.
- Ghép Taste the Goodness `470:1677` và Footer `470:1712`. Kiểm tra overlap giữa catalog và Taste; frame catalog và các card có vùng vượt ngoài kích thước parent.
- Gắn điều hướng/CTA theo nguồn và route đang tồn tại. Link nội bộ tới nội dung của hai màn dùng route/anchor xác định; phát sinh trang mới được ghi thành hạng mục riêng.

**Đầu ra:** Products desktop đầy đủ hero, chín card, promo và Footer.

**Điều kiện hoàn tất:** đúng chín sản phẩm, thứ tự, variant, spacing và điểm nối section; cả hai route tái sử dụng thành phần mà vẫn giữ hình riêng.

### 6. Hoàn thiện tương tác thuộc hai màn

**Công việc**

- Menu và cart theo Prototype states: Landing menu `500:6065`, cart `500:6694`; Products menu `500:3453`, cart `500:4290`.
- Nút thêm và feedback dùng đúng component/trạng thái đã duyệt. Badge phản ánh state thật; số “6” trong Figma dùng làm dữ liệu baseline khi kiểm tra ảnh.
- Cart quản lý thêm sản phẩm, tăng/giảm số lượng, xóa, trạng thái rỗng và subtotal khi dữ liệu giá đã xác định. Hàm tính toán thuần nằm trong feature cart; UI tách khỏi reducer/store.
- Provider tạo Zustand store riêng cho cây storefront, duy trì giỏ khi chuyển giữa hai route. Persist version 1 chỉ lưu ID/số lượng, validate khi đọc và rehydrate sau mount; không lưu giá hoặc feedback.
- Overlay có focus trap, Escape, trả focus, scroll lock, click ngoài theo thiết kế và không mở nhiều panel xung đột. Feedback thêm giỏ hỗ trợ thông báo cho screen reader.
- Checkout tham chiếu (`500:7412`, `500:5216`) là popup thông báo demo, đã triển khai. Form/endpoint đặt hàng/thanh toán cần hợp đồng BE riêng khi mở rộng commerce.

**Đầu ra:** hai màn sử dụng được menu, cart và thao tác thêm hàng bằng dữ liệu FE xác định.

**Điều kiện hoàn tất:** click nhanh/lặp không sai số lượng; route navigation không mất giỏ; subtotal đúng; thao tác bàn phím và trạng thái rỗng hoạt động.

### 7. Làm responsive từ bố cục desktop đã kiểm chứng

Chưa xác minh frame mobile chính thức. Responsive được coi là cách thích ứng từ desktop; cập nhật theo frame mobile nếu tìm thấy trong công đoạn 1.

**Công việc**

- Nội dung dùng flow/grid/flex; đồ họa nhiều lớp dùng tọa độ tương đối trong một artboard của section. Điều chỉnh breakpoint khi nội dung thực sự chật.
- Giữ tỷ lệ/crop/hướng ảnh; xác định lại vị trí décor để heading, CTA và card luôn đọc/bấm được.
- Lưới sản phẩm chuyển cột theo chiều rộng khả dụng. Các section dài như Take Away có thứ tự đọc rõ ràng trên màn nhỏ.
- Giữ góc bo, độ dày viền và font đúng vai trò; size/gap thích ứng theo giá trị có kiểm soát. Không scale toàn bộ body để giả responsive.
- Kiểm tra tối thiểu 375, 390, 768, 1024, 1280, 1521 và 1920 px; rà thêm 320 px cho tràn nội dung. Bố cục tại 1521 px là mốc gần nhất với frame 1520.8 px, có ghi nhận sai số làm tròn.

**Đầu ra:** hai route dùng được trên mobile/tablet/desktop, có bản ghi quyết định responsive cho các section phức tạp.

**Điều kiện hoàn tất:** không tràn ngang, chữ/CTA không bị décor che, card không méo, menu/cart dùng được với touch; desktop vẫn khớp baseline.

### 8. Triển khai motion sau khi chốt prototype/timeline

**Công việc**

- Đọc trigger, trạng thái đầu/cuối, duration/easing, repeat và hành vi route navigation. Tách rõ hover card, gaze/mắt, chuyển section và intro theo nguồn thực tế.
- Hai intro `584:2612` và `580:2612` đều đã duyệt; xác định cách dùng từng intro trước khi nối luồng. Tương tự, layer opacity 0 có thể thuộc trạng thái animation: chỉ bổ sung đúng asset cần thiết sau khi đã xác minh timeline, giữ yêu cầu tránh cache và bản lặp.
- CSS cho transition đơn giản. Chỉ thêm GSAP + `@gsap/react` khi timeline cần orchestration; gaze hiện tại dùng RAF và ma trận variant gốc, đủ scope/cleanup mà không thêm dependency.
- Thao tác con trỏ dùng ref và cơ chế cập nhật theo frame/`quickTo`; hạn chế render React theo mỗi lần mousemove. Đặt transform/opacity trên wrapper khi phù hợp; giữ transform bố cục riêng khỏi transform animation.
- Có `prefers-reduced-motion`, fallback cho touch và trạng thái tĩnh ổn định khi kiểm tra ảnh. Intro không khóa trang khi asset tải lỗi hoặc khi người dùng chọn giảm chuyển động.

**Đầu ra:** chuyển động có nguồn rõ ràng, module/hook tách riêng, cleanup đầy đủ.

**Điều kiện hoàn tất:** đúng trigger/timeline đã đọc; không nhảy layout, không chạy tween/listener sau unmount; hai route và reduced-motion hoạt động.

### 9. Kiểm tra độ giống, hiệu năng và bàn giao

**Đối chiếu hình ảnh**

- Chụp ở cùng viewport, DPR, dữ liệu và trạng thái; chờ font/ảnh sẵn sàng, đưa animation về mốc xác định.
- So sánh overlay theo section và screenshot toàn trang. Rà ảnh/SVG từng slot: file local, alias, callsite, crop, tỷ lệ, mask, opacity và thứ tự lớp.
- Ưu tiên sửa hình học, xuống dòng, typography, ảnh và màu trước. Mục tiêu sai lệch cạnh/mốc bố cục khoảng 1–2 CSS px ở desktop; ghi riêng sai số do fractional pixel và font antialiasing. Đây là mục tiêu kiểm tra, không phải kết quả đã đạt.
- Rà Default/Hover, menu/cart mở, feedback và breakpoint. Không dùng screenshot toàn trang thay nội dung HTML.

**Hiệu năng**

- PNG dùng `next/image` với kích thước/aspect ratio và `sizes` đúng slot; lazy load nội dung dưới fold. Đo LCP để chọn `preload` hoặc `fetchPriority`; Next 16 đã deprecate `priority`, và không phối hợp tùy tiện các chế độ tải này.
- Giữ một bộ asset nguồn; tối ưu ảnh phục vụ qua image pipeline thay vì tạo thêm các bản public trùng nội dung. Giữ SVG gốc/viewBox/tỷ lệ; dùng wrapper bố trí, tránh quy tắc width/height 100% áp cho mọi SVG.
- Chỉ tải asset dùng trong màn. SVG cây dừa khoảng 17.8 MB cần kiểm tra slot: Landing hiện dùng ảnh cây dừa PNG; tên asset SVG có trong thư mục không có nghĩa phải tải nó.
- Đánh giá preload font theo nội dung đầu trang. Load phần motion/overlay nặng theo nhu cầu; giữ nội dung chính SSR và truyền props client tối thiểu.
- Đo network, LCP/CLS và phản hồi tương tác trên production build; ghi rõ cấu hình đo. Dùng kết quả đo để tối ưu, đồng thời so lại fidelity sau mỗi thay đổi.

**Kiểm tra code và hành vi**

- `pnpm lint`, `pnpm build`; kiểm tra `/` và `/products`, điều hướng, console/hydration, lỗi tải asset và import boundary.
- Test có ý nghĩa cho cart reducer/tổng tiền và flow thêm hàng → mở cart → đổi số lượng → chuyển route → đóng panel. Chọn runner khi bắt đầu cần kiểm thử; không tạo test chỉ sao chép markup của component.
- Kiểm tra heading, alt text, link/button, focus, keyboard, reduced-motion; décor không nhận tương tác ngoài ý muốn. SVG chữ trang trí có text ngữ nghĩa tương ứng, tránh đọc lặp.
- Bàn giao preview, ảnh so sánh, bảng chênh lệch đã xử lý/còn lại và nguồn node theo section. Mỗi công đoạn có diff nhỏ và tiêu chí hoàn tất cụ thể.

**Điều kiện hoàn tất:** hai màn đủ phần tử, trạng thái và responsive đã chốt; checks qua; mọi khác biệt trong phạm vi được xử lý hoặc ghi rõ với nguồn và lý do.

## Vị trí code dự kiến

Chỉ tạo module khi công đoạn tương ứng cần dùng. Các tên dưới đây diễn tả trách nhiệm; có thể đổi tên khi context Figma xác định cấu trúc khác.

| Trách nhiệm                                | Vị trí                                                                                                                |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Route/root layout                          | `src/app/(storefront)/layout.tsx`, `page.tsx`, `products/page.tsx`                                                    |
| Section riêng Landing                      | `src/app/(storefront)/_components/`: hero, our-classics, freshly-pressed, crafted-from-cane, pure-goodness, take-away |
| Hero/catalog riêng Products                | `src/app/(storefront)/products/_components/`: products-hero, products-section, product-grid                           |
| Header/Footer/menu/overlay orchestration   | `src/components/storefront/layout/`                                                                                   |
| Taste the Goodness dùng ở hai route        | `src/components/storefront/sections/taste-the-goodness-section.tsx` và CSS Module bên cạnh                            |
| Button/dialog/quantity/outlined heading    | `src/components/storefront/ui/`                                                                                       |
| Product Card, type và fixture catalog      | `src/features/storefront/catalog/components/`, `types.ts`, `products.fixture.ts`                                      |
| Cart UI, state và hàm thuần                | `src/features/storefront/cart/`                                                                                       |
| Trạng thái overlay và provider của feature | `src/features/storefront/ui-shell/`                                                                                   |
| Ghép provider storefront                   | `src/providers/storefront/storefront-providers.tsx`                                                                   |
| Motion component/hook                      | `src/components/storefront/motion/{eyes,intro,transition}/` theo nhu cầu                                              |
| Cấu hình/toán học motion                   | `src/lib/motion/`                                                                                                     |
| Font/alias/token                           | Giữ `src/config/storefront/`; CSS token ở `src/styles/storefront/`                                                    |
| Provenance/mapping/QA notes                | `docs/design/`, ngoài application bundle                                                                              |
| Test logic/flow cần thiết                  | `tests/unit/storefront/`, `tests/e2e/storefront/`                                                                     |

Shared section là phần mở rộng nhỏ có lý do: cả hai route dùng Taste the Goodness. Khi triển khai, cập nhật cấu trúc tham chiếu nếu bổ sung đường dẫn này. Page ghép section; feature không import ngược `app`; component không chứa đồng thời nghiệp vụ cart, HTTP và motion. CSS, state, dữ liệu và animation có module sở hữu rõ ràng.

## Hướng dẫn đã tham khảo

- [`cane-repo-structure`](../.agents/skills/cane-repo-structure/SKILL.md) và [cấu trúc tham chiếu](../.agents/skills/cane-repo-structure/references/repo-structure.md): đường dẫn, tách trách nhiệm, ranh giới feature và provider.
- `vercel-react-best-practices`: client boundary nhỏ, serialization tối thiểu, tải module nặng theo nhu cầu, dùng ref cho giá trị thay đổi thường xuyên, animation wrapper SVG.
- `figma-design-to-code`: context/screenshot đầy đủ, dùng đúng asset và kiểm tra geometry từng slot.
- `gsap-react`, `gsap-performance`: scope, refs, cleanup và transform/opacity cho motion phức tạp.
- Tài liệu Next.js đang cài trong `node_modules/next/dist/docs/`: Server/Client Components, CSS và Image API. Đọc thêm guide đúng API trước mỗi phần triển khai có routing, caching, dynamic import hoặc browser state.

Override/variant card và thông số hover/gaze/feedback đã resolve từ nguồn browser + `.fig`. Hạng mục nối tiếp: xác định trigger/cách dùng hai intro nếu muốn chạy tự động, frame mobile chính thức nếu bổ sung, giá còn trống và hợp đồng commerce/BE khi mở rộng checkout.
