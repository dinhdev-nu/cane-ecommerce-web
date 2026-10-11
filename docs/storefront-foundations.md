# Nền tảng storefront Cane

Nguồn chính thức là [file Figma CANE đã được duyệt](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=0-1), kiểm tra lại ngày 10/10/2026. Phạm vi asset gồm layer đang hiển thị trong 10 nhóm CANE trên canvas, kể cả nhóm Assets và component variant. [Bảng nguồn chi tiết](storefront-design-source.md) ghi frame, font và phương pháp nhập.

## Vị trí và trách nhiệm

| Nội dung                                       | Vị trí                                             |
| ---------------------------------------------- | -------------------------------------------------- |
| 53 PNG gốc                                     | public/images/products/, public/images/storefront/ |
| 88 SVG hoàn chỉnh                              | public/svg/products/, decorations/, icons/         |
| 7 font và giấy phép                            | public/fonts/storefront/                           |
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

## Font và token

Font được khai báo bằng next/font/local và scope trong root layout storefront. Mouse Memoirs là body, Modak là display; Barlow Condensed 700/800, Caveat Brush, Lilita One và Chewy dùng theo layer. Cả 7 file font đều đang được dùng và có hash khác nhau. Chỉ Mouse Memoirs preload; các font khác tải khi CSS sử dụng.

Tailwind có font-cane-body, font-cane-display, font-cane-condensed, font-cane-brush, font-cane-classics, font-cane-sticker. CSS có thể dùng var(--font-modak) và các biến tương ứng. font-synthesis: none tránh tạo weight/italic ngoài Figma. Barlow Condensed là fallback cho glyph tiếng Việt thiếu trong các font trang trí; bảng kiểm tra ở docs/design/font-glyph-coverage.json.

JSON token là nguồn sửa màu, khoảng cách, bo góc và viền. Chạy để cập nhật CSS:

```sh
node scripts/design/generate-storefront-tokens.mjs
```

Mỗi token có nodes làm minh chứng; bộ số đo đã thu gọn còn 729 node. Spacing âm cần chuyển thành margin/transform; stroke chữ trang trí không dùng làm border UI. Figma INSIDE stroke cần tính cùng box sizing.

## Bộ tài nguyên sau khi dọn

- 53 PNG giữ nguyên byte gốc; không còn bản trùng pixel. Đã xóa 3 PNG badge nguyên liệu của Products ngày 11/10/2026: thịt, cà chua và xà lách; mặt cười được lấy lại theo yêu cầu tiếp theo.
- 88 SVG dùng chung cho 307 placement; đã kiểm tra render để gộp các bản khác scale/vị trí.
- 7 font, 6 họ font; hai weight Barlow Condensed có nội dung khác nhau.
- 10 Gaze, 3 curtain, 3 cover, 2 progress vector và 9 chữ Hero.
- Bộ tài nguyên hiện tại có 141 PNG/SVG trong manifest, không có file mồ côi hoặc trùng hash; SHA-256 được kiểm tra bằng `check-storefront-assets.mjs`. Bản kiểm tra ban đầu ngày 10/10/2026 có 144 PNG/SVG trước khi xóa 4 badge và khôi phục lại mặt cười.

Tổng PNG/SVG khoảng 110,1 MB, chủ yếu là ảnh PNG gốc và SVG cây dừa nhiều đường vector. Đây là bộ nguồn có trên canvas; tối ưu dung lượng phục vụ web là bước riêng khi triển khai màn hình. Không import manifest/số đo vào client bundle.

- 11/10/2026: lấy lại mặt cười Products từ Figma node `470:879`, byte/hash khớp ảnh gốc; tên rõ mục đích `products-hero-smile.png`. Ba badge nguyên liệu vẫn đã xóa.
