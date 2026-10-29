# Nền tảng storefront Cane

Nguồn chính thức là [file Figma CANE đã được duyệt](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=0-1), kiểm tra lại ngày 10/10/2026. Phạm vi asset gồm layer đang hiển thị trong 10 nhóm CANE trên canvas, kể cả nhóm Assets và component variant. [Bảng nguồn chi tiết](storefront-design-source.md) ghi frame, font và phương pháp nhập.

## Vị trí và trách nhiệm

| Nội dung                                       | Vị trí                                             |
| ---------------------------------------------- | -------------------------------------------------- |
| 53 PNG gốc                                     | public/images/products/, public/images/storefront/ |
| 88 SVG hoàn chỉnh                              | public/svg/products/, decorations/, icons/         |
| 3 WOFF2 và giấy phép                           | public/fonts/storefront/                           |
| Next font                                      | src/config/storefront/fonts.ts                     |
| Alias asset và kích thước/viewBox              | src/config/storefront/assets.ts                    |
| Token màu, spacing, radius, border, typography | src/config/storefront/design-tokens.json           |
| CSS token và font storefront                   | src/styles/storefront/tokens.css, globals.css      |
| Root layout                                    | src/app/(storefront)/layout.tsx                    |
| Manifest và số đo token/placement đã lọc       | docs/design/                                       |
| Sinh CSS từ token                              | scripts/design/generate-storefront-tokens.mjs      |

Mỗi asset giữ một file; các placement lặp dùng chung đường dẫn. Đã bỏ raw inventory, lớp ẩn, opacity 0 và mảnh SVG con xuất dư. Bitmap tham chiếu bên trong cấu trúc SVG sản phẩm không xuất riêng. Bản có nền/xóa nền hoặc khác hình dáng được giữ riêng.

## Dùng asset

```tsx
import Image from "next/image";
import { storefrontAssets } from "@/config/storefront/assets";

const image = storefrontAssets.products["cane-vinegar"].cutout;

<Image
  src={image.src}
  width={image.width}
  height={image.height}
  alt="Giấm mía Cane"
/>;
```

SVG Light nằm ở storefrontAssets.products["cane-vinegar"].light. Các nhóm images, decorations, icons, gaze, intro và heroLetters chứa những asset còn lại. Plus và Plus Hover dùng chung một SVG.

Đọc crop/paint placement trong docs/design/storefront-assets.json và số đo trong storefront-figma-nodes.json. width/height của PNG là kích thước gốc, không thay thế kích thước layout Figma. SVG dùng chung có thể có placementViewBox riêng; giữ đúng kích thước/transform của vị trí khi triển khai.

Chín SVG chữ Hero đã sửa cách vẽ stroke OUTSIDE bằng path stroke trước/fill sau, giữ hình học gốc. SVG Gaze Rest có sáu path ID để component mắt tham chiếu; script `prepare-gaze.mjs` sinh ma trận variant, không tạo thêm SVG hoặc chép path vào JSX. Manifest hash cập nhật theo các sửa đổi này. Dùng `node scripts/design/check-storefront-assets.mjs` để kiểm tra hash, bản lặp và asset ngoài manifest.

## Refresh và vị trí cuộn

Refresh đưa storefront về đầu trang dưới lớp intro, để sau intro bắt đầu lại từ Hero như hành vi đã quan sát ở CRAV. `src/lib/motion/reload-scroll.ts` tạm chặn khôi phục vị trí cuộn của trình duyệt trước hydration; URL có hash khi refresh được bỏ hash, giữ path/query và history state. `SmoothScroll` đồng bộ vị trí của Lenis, bộ nhớ cuộn và chế độ history của ScrollTrigger. Intro chốt reset trước khi màn che bắt đầu mở. `pageshow` chỉ khôi phục chế độ history, không reset muộn khi người dùng đã cuộn. Back/Forward và lần điều hướng mới đến anchor giữ hành vi hiện tại. Cơ chế cũng áp dụng với reduced motion, không đổi CSS, nhịp intro hoặc animation của section.

## Font và token

Font được khai báo bằng next/font/local và scope trong root layout storefront. Từ 29/10/2026, typography runtime được đối chiếu từng section với [CRAV](https://www.cravburgers.shop/): vai trò **Mouse Memoirs 400** dùng bản Việt hóa **Cane Grove VN v0.101** cho tiêu đề lớn, nội dung và điều hướng; vai trò **Modak 400** dùng **Cane Mallow VN v0.101** cho thương hiệu, kicker, sticker và nhãn địa điểm. **Barlow Condensed 700** được giữ làm font chính cho tên sản phẩm trong carousel Our Classics trên desktop/mobile. Chỉ Cane Grove VN preload; các font khác tải khi CSS sử dụng. Giữ `display: swap`, weight, CSS variable và cách scope như trước.

Tailwind giữ `font-cane-body` và `font-cane-display`. `DesignText` nhận `mouse`, `modak` hoặc `barlow`; không tạo weight/italic giả (`font-synthesis: none`). Hai bản Việt hóa đủ 134 ký tự Việt đặc thù và tám dấu tổ hợp, nên chữ Việt cùng vai trò được vẽ bằng một family. Barlow vẫn là font carousel và fallback cho các glyph khác. Cmap hiện tại và mẫu lịch sử nằm ở `docs/design/font-glyph-coverage.json`.

Đã bỏ Lilita One, Chewy, Caveat Brush và Barlow Condensed 800 khỏi cấu hình, CSS, manifest và tài nguyên public. Runtime có **3 file WOFF2, 122.840 byte**, giảm **142.040 byte (53,6%)** so với ba bản WOFF2 đầy đủ trước subset. Modak Việt hóa: **195.776 → 54.072 byte**; Mouse Memoirs Việt hóa: **29.672 → 29.336 byte**. Hai bản Việt hóa chỉ giữ Latin + tiếng Việt và ký hiệu thông dụng; giữ nguyên outline, advance, metrics dọc, hinting và hành vi OpenType của các chữ còn lại. Bộ giữ gồm toàn bộ ký tự có tên Unicode LATIN trong nguồn; U+0020–024F, U+0300–036F, U+1E00–1EFF, U+2000–206F, U+20A0–20CF, U+2100–214F, U+2190–21FF, U+2200–22FF, U+FEFF và U+FFFD nếu nguồn hỗ trợ. Glyph phụ thuộc được giữ theo layout closure; không lấy danh sách ký tự từ nội dung trang hiện tại. Devanagari được bỏ khỏi hai font này, các ngôn ngữ khác dùng fallback. ZIP/TTF và bản thiết kế nguồn nằm trong Codex ngoài repo; SHA-256, tên gói/version được ghi ở `docs/design/font-sources.json` và manifest. `METADATA.pb` gốc được chú thích là thông tin upstream, giấy phép OFL vẫn đi kèm. Các bản ghi Figma/font nguồn cũ được giữ làm lịch sử.

Để tái tạo hai font, chuẩn bị TTF ngoài repo theo đường dẫn `modak/modak-vn-regular-cane.ttf` và `mouse-memoirs/mouse-memoirs-vn-regular-cane.ttf`, rồi chạy `python scripts/design/compress-storefront-fonts.py <source-root> --family modak --family mouse-memoirs` với `fonttools[woff]` và `uharfbuzz`. Chế độ subset được ghi trong manifest nên lệnh tái tạo tự giữ đúng bộ Latin/Việt; để khởi tạo trên manifest chưa có subset, thêm `--subset-latin-vietnamese`. Script kiểm tra hash nguồn, đủ ASCII/134 chữ Việt/tám dấu tổ hợp, outline/advance/hint/metrics và hàng nghìn mẫu shaping với TTF trước khi ghi file và cập nhật manifest; không sửa metrics. Bộ công cụ đã kiểm tra: fontTools 4.68.0, Brotli 1.2.1, uharfbuzz 0.57.0. Đã đối chiếu 19.453 mẫu shaping với nguồn; 1.620 mẫu render/độ rộng trên Chrome ở 16/48/100px không khác pixel. Trang chủ, Products, Contact và 404 đạt trên desktop/mobile với menu và intro; chưa kiểm tra Safari/iOS. Dữ liệu chữ được giữ không thay đổi, nhưng metrics dọc của bản Việt hóa lớn hơn để chứa dấu; đối chiếu line-height, căn chữ và mask animation khi đổi font sau này.

### Đối chiếu typography từng section (29/10/2026)

Đọc computed styles của CRAV ở desktop 1536 × 900 và kiểm tra lại bố cục mobile. CRAV chỉ khai báo Mouse Memoirs 400 và Modak 400; Arial là fallback hệ thống. CANE giữ hình ảnh, nội dung và hình học riêng. Kích thước chữ được điều chỉnh theo độ dài nội dung khi đổi family, không sao chép cùng một số pixel cho các chuỗi khác nhau.

| CANE | Phần tương ứng trên CRAV | Đối chiếu và thay đổi |
| --- | --- | --- |
| Header / menu | Header / menu | Đã cùng vai trò: thương hiệu Modak, liên kết Mouse Memoirs. Giữ nguyên. |
| 1. Sweet Cane | Hero “THE BURGER” | Đã đúng: heading Mouse Memoirs, sticker Modak, mô tả Mouse Memoirs. Chín chữ SVG hero là outline thiết kế, không phải font tải thêm. |
| 2. Our Classics | About / “TOP CLASSIC” | Kicker Lilita One → Modak. Heading Mouse Memoirs giữ nguyên. “NEW” là phần CANE bổ sung: Modak, kích cỡ co giãn theo viewport; nền trắng tự ôm chữ và padding, không dùng box chữ/nền độc lập. |
| Carousel trong Our Classics | Gallery ảnh dưới About | CRAV không có các card sản phẩm/sticker này. Sticker Chewy → Modak; nền SVG tự giãn theo chữ và padding trên desktop/mobile. Tên sản phẩm khôi phục Barlow Condensed 700 cùng CSS gốc: desktop 28/31 theo artboard, mobile dùng token name-size/1.05. |
| 3. Freshly Pressed | “EXPERIENCE / FOOD THAT FEELS GOOD” | Kicker Modak xanh viền trắng, bỏ thanh nền và nghiêng −8° ở mọi kích thước: desktop 34/30,6; compact 4,5vw, từ 768px là 3,6vw. Hai câu lợi ích dùng Mouse Memoirs 28/31; gạch chân desktop kéo lên 40 đơn vị thiết kế, compact giảm khoảng cách từ 2vw còn 0,4vw. Heading cong giữ nguyên. |
| 4. Crafted From Cane | Ảnh burger toàn chiều rộng | Không có chữ HTML để thay font. Chữ trong ảnh bao bì là một phần của ảnh. |
| 5. Pure Goodness | Ingredients / “PURE QUALITY” | Đã đúng: kicker Modak, heading lớn Mouse Memoirs. Giữ nguyên. |
| 6. Take Away | Map / “TAKE AWAY” | Kicker Modak, heading/mô tả Mouse Memoirs đã đúng. Địa điểm Barlow 800 → Modak 400 (desktop 41,65 → 27,4, CRAV khoảng 27,648); mobile 8vw → 7vw để vừa tên Việt dài. |
| 7. Taste The Goodness | CTA / “FEEL IT” | Đã đúng: kicker Modak, heading/nội dung Mouse Memoirs. Giữ cỡ chữ phù hợp câu CANE dài hơn. |
| Footer | Footer CRAV | Đã đúng: wordmark Modak, nội dung/liên kết Mouse Memoirs. Giữ nguyên. |

Các đổi font ở Our Classics, carousel, Freshly Pressed và Take Away đều được áp dụng cho cả component desktop và CSS mobile. Các cỡ chữ CRAV trên là số đo tại viewport tham chiếu, không phải token dùng cho mọi breakpoint.

`ClassicsBadge` trong landing `_components/` dùng chung cho NEW và sticker; chỉ điểm neo desktop giữ tọa độ artboard. Nội dung và padding quyết định kích thước, SVG nằm tuyệt đối trong cùng surface. Compact dùng NEW `5vw` và sticker carousel `3.2vw`, không giữ cỡ tối thiểu: màn hình nhỏ dần thì chữ, padding, bo góc và nền cùng thu nhỏ, kể cả dưới 360px. Sticker giảm 36% mỗi chiều so với mức `5vw` để làm nhãn phụ, nhường điểm nhấn cho ảnh sản phẩm. Desktop giữ NEW `clamp(1rem, 1.57812cqw, 1.75rem)` và sticker `1.31510cqw`.

Kiểm tra sau thay đổi: production build/TypeScript, validator asset, 83 unit test và 16 E2E desktop/mobile đều qua. Lint không có lỗi; còn cảnh báo cũ trong `output/playwright/intro-1-2026-10-19/capture-intro.cjs`. Đã xem từng section ở desktop 1536 × 900 và mobile 390 × 844; các nhãn địa điểm tiếng Việt không tràn box chữ.

Sau khi sửa badge và khôi phục tên carousel: production build/TypeScript, lint các file sửa, validator asset và 4 E2E intro/breakpoint/reduced-motion desktop/mobile đều qua. Đã đo ở 320, 390, 768, 1024, sát trên breakpoint desktop và 1536px: nền khớp kích thước badge, chữ không tràn, không phát sinh cuộn ngang trang; ảnh kiểm tra mobile/desktop đã được lưu ngoài repo.

JSON token là nguồn sửa màu, khoảng cách, bo góc và viền. Chạy để cập nhật CSS:

```sh
node scripts/design/generate-storefront-tokens.mjs
```

Mỗi token có nodes làm minh chứng; bộ số đo đã thu gọn còn 729 node. Spacing âm cần chuyển thành margin/transform; stroke chữ trang trí không dùng làm border UI. Figma INSIDE stroke cần tính cùng box sizing.

## Bộ tài nguyên sau khi dọn

- 53 PNG giữ nguyên byte gốc; không còn bản trùng pixel. Đã xóa 3 PNG badge nguyên liệu của Products ngày 11/10/2026: thịt, cà chua và xà lách; mặt cười được lấy lại theo yêu cầu tiếp theo.
- 88 SVG dùng chung cho 307 placement; đã kiểm tra render để gộp các bản khác scale/vị trí.
- 3 WOFF2: Mouse Memoirs 400, Modak 400 và Barlow Condensed 700 (tên carousel và fallback tiếng Việt).
- 10 Gaze, 3 curtain, 3 cover, 2 progress vector và 9 chữ Hero.
- Bộ tài nguyên hiện tại có 141 PNG/SVG trong manifest, không có file mồ côi hoặc trùng hash; SHA-256 được kiểm tra bằng `check-storefront-assets.mjs`. Bản kiểm tra ban đầu ngày 10/10/2026 có 144 PNG/SVG trước khi xóa 4 badge và khôi phục lại mặt cười.

Tổng PNG/SVG khoảng 110,1 MB, chủ yếu là ảnh PNG gốc và SVG cây dừa nhiều đường vector. Đây là bộ nguồn có trên canvas; tối ưu dung lượng phục vụ web là bước riêng khi triển khai màn hình. Không import manifest/số đo vào client bundle.

- 11/10/2026: lấy lại mặt cười Products từ Figma node `470:879`, byte/hash khớp ảnh gốc; tên rõ mục đích `products-hero-smile.png`. Ba badge nguyên liệu vẫn đã xóa.
