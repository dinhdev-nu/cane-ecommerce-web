# Tài nguyên thiết kế và motion

Nguồn thiết kế là [file Figma CANE](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=0-1), với các frame CANE đã duyệt. Dùng [thiết kế Storefront](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/02-storefront-design.md) và [thiết kế Dashboard](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/02-dashboard-design.md) để tra frame, trạng thái UI, ảnh đối chiếu và yêu cầu từng màn.

## Nguồn và vị trí tài nguyên

| Tài nguyên                                        | Vị trí và cách dùng                                                                                                                                                                                                   |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ảnh sản phẩm, ảnh section, SVG và font Storefront | Nằm trong `public/`. [Manifest Storefront](design/storefront-assets.json) ghi node nguồn, crop, paint placement, viewBox và checksum. [Snapshot node Figma](design/storefront-figma-nodes.json) hỗ trợ tra số đo gốc. |
| SVG Admin                                         | `public/svg/admin/`. [Manifest Admin](design/admin-assets.json) ghi node nguồn Warehouse, kích thước gốc và checksum. Giữ kích thước hoặc crop có chủ đích của từng icon.                                             |
| Tài nguyên giới thiệu repo                        | `docs/asset/readme/`, tách khỏi tài nguyên dùng trong ứng dụng.                                                                                                                                                       |

Khi xuất lại từ Figma, giữ đúng layer CANE, geometry, transform, fill, stroke, opacity, alpha và crop đã duyệt. Số pixel của PNG dùng để đối chiếu file nguồn. Layout từng breakpoint lấy số đo từ node và cách triển khai hiện hành. Giữ riêng các pose hoặc crop khác nhau và cập nhật manifest cùng asset.

Các màn CRAV là tham chiếu cho những phần được kế thừa vào CANE. Kiểm quyền sử dụng trước khi phân phối lại thiết kế, ảnh, SVG, video, logo hoặc phần kế thừa. Font mang giấy phép đi kèm trong `public/fonts/`. [Danh mục nguồn font](design/font-sources.json) lưu phiên bản, đường dẫn nguồn và SHA-256.

Our Story dùng ảnh gốc từ bản sao `Cane.fig`. Manifest ghi node, SHA-1 của image paint và vùng cắt theo layer cho hero, ảnh thu hoạch và năm ảnh chương. Mascot ở `1025:4550` dùng cùng ảnh gốc với mascot Contact. Hai mascot `contact-sugarcane` và `contact-juice` được dùng chung giữa hai trang qua asset Storefront và `StickerSurface`, không xuất thêm bản sao ảnh.

## Font và token

Storefront dùng Cane Grove VN cho vai trò Mouse Memoirs 400 và Cane Mallow VN cho vai trò Modak 400. Cả hai là bản Việt hóa v0.101. Barlow Condensed 700 tiếp tục dùng cho tên sản phẩm ở Our Classics. [`src/config/storefront/fonts.ts`](../src/config/storefront/fonts.ts) là cấu hình runtime. Giữ CSS variable theo vai trò, chỉ preload Cane Grove VN và kiểm line-height, căn chữ và mask khi thay font. Admin dùng Inter và theme riêng.

Khi cần tạo lại WOFF2, chuẩn bị TTF nguồn ngoài repo tại `modak/modak-vn-regular-cane.ttf` và `mouse-memoirs/mouse-memoirs-vn-regular-cane.ttf` dưới cùng thư mục. Dùng `fonttools[woff]` và `uharfbuzz` với [`compress-storefront-fonts.py`](../scripts/design/compress-storefront-fonts.py).

```text
python scripts/design/compress-storefront-fonts.py <source-root> --family modak --family mouse-memoirs
node scripts/design/check-storefront-assets.mjs
```

Giữ subset Latin/Việt theo manifest. Script đối chiếu hash nguồn, glyph, outline, hint, metrics và shaping. [Báo cáo độ phủ glyph](design/font-glyph-coverage.json) dùng để đối chiếu bộ ký tự.

## Motion Storefront

- Intro khi tải tài liệu và curtain khi chuyển route có vòng đời riêng. Route reveal chờ đúng nội dung đích đã commit và hydrate. Giữ đường fail-open khi chunk hay ảnh lỗi, và cleanup observer, tween và scroll lock khi đổi route hoặc preference. Reduced motion bỏ controller và phần tải vector riêng của intro.
- [`import-intro-motion.mjs`](../scripts/design/import-intro-motion.mjs) tái xuất track từ bản sao `.fig`. Giữ easing, quỹ đạo, điểm chạm và timing đã duyệt. Clock runtime điều phối lớp readiness và nhịp hop chung. Dùng thời lượng runtime trong code khi đối chiếu bằng browser.
- [`prepare-gaze.mjs`](../scripts/design/prepare-gaze.mjs) dùng các SVG nguồn để sinh ma trận hướng nhìn. Giữ sáu path ID trong `gaze-rest.svg`. Với ảnh responsive, đồng bộ breakpoint của `<picture>` với CSS để chỉ tải artwork theo viewport đang dùng.
- Kiểm refresh về đầu trang dưới intro, Back/Forward và anchor như ba hành vi riêng. Bảo toàn vị trí hoặc pha khi carousel đổi giữa autoplay và tương tác tay. Khi sửa artwork hoặc animation, đối chiếu vị trí chữ và hình sau khi motion kết thúc.

## Kiểm tra khi thay đổi

Chạy `node scripts/design/check-storefront-assets.mjs` để đối chiếu cả hai manifest, hash, file thiếu, dư và bản lặp. Sau build, kiểm các breakpoint và reduced motion trên browser. Với intro hoặc điều hướng, kiểm thêm lỗi tải chunk, tải trực tiếp đường dẫn và Back/Forward. Dùng [hướng dẫn Playwright Storefront](../tests/e2e/storefront/README.md) để chạy kiểm hồi quy bộ nhớ khi thay đổi vòng đời motion.
