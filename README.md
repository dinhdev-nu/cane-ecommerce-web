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

Validator kiểm tra hash, bản lặp và file ngoài manifest. Bộ nguồn hiện có **89 PNG (36 trạng thái jelly của intro), 88 SVG, 7 TTF thuộc 6 family**; không nhập lại cache Figma. Khi sửa token, chạy `node scripts/design/generate-storefront-tokens.mjs`. `prepare-gaze.mjs` sinh lại ma trận từ các SVG mắt gốc, không thêm bản sao asset.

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
