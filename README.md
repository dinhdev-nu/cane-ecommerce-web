# CANE storefront

Next.js 16.4.0, React 19.3, TypeScript, CSS Modules và Tailwind 4. Hai route từ Figma đã duyệt:

- `/`: **CANE — Landing — Bản chỉnh sửa**, node `259:5`.
- `/products`: **CANE-products-Bản chỉnh sửa**, node `470:874`.

## Chạy local

Yêu cầu Node.js 22 và pnpm 10.10.0.

```sh
pnpm install
pnpm dev
```

Mở [Landing](http://localhost:3000) hoặc [Products](http://localhost:3000/products). Kiểm tra production:

```sh
pnpm build
pnpm start --port 3001
```

## Kiểm tra

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm test:unit
node scripts/design/check-storefront-assets.mjs
```

E2E lifecycle trên desktop/mobile và đo bộ nhớ chuyển trang/panel dùng Playwright
với bản production: `pnpm test:e2e` và `pnpm test:e2e:memory`.
Đọc [hướng dẫn E2E](tests/e2e/storefront/README.md) để cài Chromium, xem phương pháp
đo, giới hạn và lấy JSON/heap snapshot. Kết quả mặc định ở `output/playwright/`
(không đưa vào Git).

Validator kiểm tra hash, bản lặp, đường dẫn thiếu, file không dùng và file ngoài manifest. Bộ nguồn hiện có **44 PNG, 68 SVG, 7 TTF thuộc 6 family**; intro tái sử dụng chín SVG sản phẩm, không thêm ảnh riêng. Chín SVG hướng nhìn là đầu vào của `prepare-gaze.mjs`; metadata và giấy phép font được giữ cùng nguồn. `public` còn **77,11 MB**, giảm 34,00 MB sau khi bỏ 34 file không dùng.

Chạy `node scripts/design/audit-public-assets.mjs` để xem dung lượng, SHA-256 và nơi tham chiếu từng file. Kiểm kê đối chiếu alias với code, CSS, font và script thiết kế; khai báo trong manifest hoặc registry tự nó không được tính là sử dụng. Khóa động chưa suy ra được được giữ thận trọng và báo riêng. Khi sửa token, chạy `node scripts/design/generate-storefront-tokens.mjs`.

## Cấu trúc và nguồn

- Route ghép section; phần riêng nằm trong `src/app/(storefront)/_components/` hoặc `products/_components/`.
- Header/footer/menu ở `src/components/storefront/layout/`; Taste dùng chung ở `components/storefront/sections/`.
- Product Card và cart/state/dữ liệu ở `src/features/storefront/`; mắt ở `components/storefront/motion/eyes/` và `lib/motion/`.
- Font/alias/token ở `src/config/storefront/`; reset và CSS token ở `src/styles/storefront/`.

Đọc [AGENTS.md](AGENTS.md), [Cane structure skill](.agents/skills/cane-repo-structure/SKILL.md) và guide đúng phiên bản trong `node_modules/next/dist/docs/` trước khi sửa Next.js. Rule Turbopack chỉ xử lý `globals.css` bằng Tailwind; mở rộng sang mọi CSS làm mất export của CSS Modules.

[Nguồn thiết kế](docs/storefront-design-source.md), [foundations](docs/storefront-foundations.md), [kế hoạch/kết quả](docs/storefront-fe-implementation-plan.md), [mapping](docs/design/storefront-implementation-map.md), [QA](docs/design/storefront-qa.md).

## Phạm vi hiện tại

Menu, hover, mắt, cart, subtotal và điều hướng hoạt động bằng dữ liệu FE. Giỏ giữ khi chuyển route và lưu các dòng sản phẩm khi reload. Checkout/API chưa nối. Ba sản phẩm chưa có giá trong Figma giữ `null`, không cộng vào subtotal. Mobile là adaptation desktop vì chưa có frame mobile chính thức.

Intro 1 chạy mỗi lần mở/reload tài liệu; Intro 2 chạy khi nhấn liên kết giữa `/` và `/products`. Nội dung hydrate phía sau curtain nhưng entrance chỉ bắt đầu sau khi intro kết thúc. Back/Forward và anchor cùng trang đi trực tiếp theo CRAV; reveal chạy một lần mỗi lượt vào route, scrub/parallax đảo chiều theo scroll. Reduced motion và không-JS giữ toàn bộ nội dung tĩnh. Chi tiết ở [intro lifecycle](docs/storefront-design-source.md#runtime-intro).

Keyframe và trạng thái jelly của Intro 1 lấy từ bản `.fig` gốc. `scripts/design/import-intro-motion.mjs` sinh lại dữ liệu chuyển động và manifest có hash nguồn; parser chỉ dùng lúc nhập thiết kế, không thuộc bundle ứng dụng.
