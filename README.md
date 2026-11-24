# CANE storefront

Next.js 16.4.5, React 19.3, TypeScript, CSS Modules và Tailwind 4. Hai route từ Figma đã duyệt:

- `/`: **CANE — Landing — Bản chỉnh sửa**, node `259:5`.
- `/products`: **CANE-products-Bản chỉnh sửa**, node `470:874`.

## Chạy local

Dashboard WP06 có root/theme độc lập tại `/admin`; xem [runbook](docs/wp06-dashboard.md).
Next.js và bộ lint cùng bản được vá bảo mật lên 16.4.5 ngày 17/11/2026 theo quyết định
chủ dự án; giữ nguyên giao diện và token storefront. Bằng chứng kiểm và căn cứ advisory
ở `../cane-mvp/docs/pm/wp06-execution.md`.

Yêu cầu pnpm 10.10.0. `pnpm-workspace.yaml` ghim Node.js 26.13.0 cho các
lệnh `pnpm run` và `pnpm node`; pnpm tải runtime từ Node.js khi cần.
Kiểm bằng `pnpm --version` và `pnpm node --version`.

Ứng dụng dùng TypeScript 7.0.2 cho typecheck và Next build. Workspace riêng
`tooling/eslint` cung cấp `eslint-config-next` cùng gói tương thích Microsoft
`@typescript/typescript6` 6.0.2 cho các công cụ cần compiler API. Dependency
tương thích chỉ phục vụ tooling, không nằm trong bundle ứng dụng. Script kiểm tài
nguyên dùng cùng package này để đọc AST. Cài dependency
trực tiếp bằng version chính xác và giữ manifest/lockfile cùng thay đổi.

ESLint 10.12.0 giữ rules Next/React Hooks/TypeScript. Ba ngoại lệ peer được
ghim theo đúng phiên bản plugin tại `pnpm-workspace.yaml`; kiểm runtime và
các ca cố ý sai khi thay bộ lint, không mở rộng ngoại lệ sang dependency khác.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Mở [Landing](http://localhost:3000) hoặc [Products](http://localhost:3000/products). Kiểm tra production:

```sh
pnpm build
pnpm start --port 3001
```

## SEO và môi trường

Copy `.env.example` thành `.env.local`. Local dùng
`NEXT_PUBLIC_SITE_URL=http://localhost:3000` và `SITE_ENV=local`.
Title/description, tên, ngôn ngữ, ảnh và social được quản lý trong
`src/config/storefront/site.ts`; Metadata API dùng helper bên cạnh.

Chỉ tạo file env khi chưa có: PowerShell dùng `Copy-Item .env.example .env.local`,
Linux dùng `cp -n .env.example .env.local`. `.env.local` không đưa vào Git.

- `local` và `preview`: `noindex, nofollow`, robots `Disallow: /`, sitemap rỗng.
- Chỉ `SITE_ENV=production` cùng production build và origin HTTPS public mới cho
  index; Vercel preview vẫn bị noindex. `NODE_ENV=production` một mình không đủ.
- TODO trước khi public: thay URL bằng domain HTTPS thật, đặt `SITE_ENV=production`
  và **build lại**. Metadata/robots/sitemap được tạo trong build; đổi biến rồi chỉ
  restart không cập nhật nội dung đã prerender.
- TODO: điền URL social CANE thật và locale theo vùng nếu cần. Social đang `null`
  không được xuất vào JSON-LD; link footer hiện có giữ nguyên.

Metadata riêng cho `/`, `/products`, `/contact`; 404 độc lập giữ `noindex` và HTTP 404. Home xuất JSON-LD `WebSite`/`Organization` bằng script server, không thêm JS
thực thi, không khai báo địa chỉ, đánh giá hoặc dữ liệu kinh doanh chưa có.

Ảnh chia sẻ tái sử dụng `public/images/storefront/contact-juice.webp`: một mascot
đặt giữa khung 1200×630 trong suốt, theo bố cục Crav. Favicon dùng ly nước mía vàng,
ống hút xanh ngắn, kẹo và đường cục ôm hai bên chân ly; nguồn raster ở
`scripts/seo/cane-favicon-source.png`. ICO trong suốt
chứa 16/32/48 px; icon manifest và Apple có nền kem. Không giữ SVG favicon cũ.
Chạy thủ công `node scripts/seo/generate-brand-assets.mjs` khi cần xuất lại ICO/PNG.
Script chỉ dùng Sharp đã đi kèm Next và asset local, không cần mạng hoặc tải font;
không chạy khi build/start và không thêm xử lý ảnh vào runtime storefront.
Các PNG được commit cùng nguồn để build không phụ thuộc mạng.
PNG chia sẻ và icon manifest ở `public/seo/`, dùng URL ổn định và không thuộc bộ
ảnh nhập từ Figma. Favicon/Apple icon dùng file conventions trong `src/app/`.

Kiểm tra production local theo thứ tự `pnpm build`, rồi `pnpm start`.
Kiểm tra HTML ba trang, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`,
`/seo/cane-share.png` và một URL không tồn tại. Local vẫn phải noindex sau build.

## Kiểm tra

```sh
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test:unit
pnpm exec node scripts/design/check-storefront-assets.mjs
pnpm build
```

E2E lifecycle trên desktop/mobile và đo bộ nhớ chuyển trang/panel dùng Playwright
với bản production: `pnpm test:e2e` và `pnpm test:e2e:memory`.
Đọc [hướng dẫn E2E](tests/e2e/storefront/README.md) để cài Chromium, xem phương pháp
đo, giới hạn và lấy JSON/heap snapshot. Kết quả mặc định ở `output/playwright/`
(không đưa vào Git).

`typecheck` sinh lại route types bằng `next typegen` trước khi gọi compiler,
nên chạy được khi chưa có `.next`/`next-env.d.ts`. `pnpm format` ghi định dạng;
`format:check` chỉ kiểm. Formatter bỏ qua asset có hash, lockfile và đầu ra sinh
tự động theo `.prettierignore`.

Để kiểm dựng lại từ checkout mới: cài bằng frozen lockfile, tạo env local,
chạy các lệnh kiểm trên, cài Chromium rồi chạy E2E. Không sao chép `node_modules`,
`.next` hoặc env cá nhân từ máy khác. Cần mạng cho lần tải Node/package/browser;
font và tài nguyên runtime đã có trong Git. Giữ nguyên patch GSAP khi cài sạch.

## Kết quả tải staging WP07

Lượt đo NFR-001 ngày 22/11/2026 đạt trên staging Singapore với FE `b19f214`
chạy sau Nginx/HTTPS. Phép đo gồm tải HTTP lấy giá, báo giá và tạo đơn, cùng
tải làm mới Dashboard, đọc chi tiết và thao tác chuẩn bị đơn. Xem
[số liệu và cấu hình phép đo trong workspace CANE](../cane-mvp/docs/pm/wp07-execution.md#wp07-nfr-001-staging).

## Kết quả kiểm trình duyệt và thiết bị WP07

Ngày 24/11/2026, NFR-002 và NFR-008 đạt theo ma trận đã duyệt trên Windows,
iPhone và Android thật. Bản vá FE gồm xử lý dải gợi ý cuộn che nút đặt hàng
và giữ form đăng nhập Admin trong khung khi Safari mở bàn phím. Bản tinh chỉnh
lớp mờ và khoảng đệm checkout được kiểm lại trên Chrome local.
[Ma trận, phiên bản và bằng chứng kiểm](../cane-mvp/docs/pm/wp07-browser-device-test-plan.md#wp07-browser-device-followup) ·
[Mốc bàn giao QA](../cane-mvp/docs/pm/wp07-execution.md#wp07-browser-device-closeout).

Commit theo Conventional Commits, ví dụ `chore(toolchain): align frontend tools`;
chỉ stage mã, cấu hình và tài liệu cần thiết sau khi kiểm đạt. Không stage env,
dependency, build, ảnh chụp hoặc báo cáo/heap snapshot của lượt thử.

Workflow [Frontend CI](.github/workflows/frontend-ci.yml) chạy khi push `main`, mở
PR hoặc chạy thủ công: Ubuntu 24.04, Node/pnpm đúng bộ khóa, cài frozen lockfile,
lint/typecheck/format/unit/asset/build và hai bộ E2E. Build một lần; lifecycle và
memory chạy tuần tự, mỗi bộ dùng một worker và thư mục báo cáo riêng. Artifact
thông thường giữ 7 ngày; heap snapshot chỉ tải lên khi lỗi và giữ 3 ngày. Kết quả
local không thay cho kết quả run trên GitHub của đúng commit.

Validator kiểm tra hash, bản lặp, đường dẫn thiếu, file không dùng và file ngoài manifest. Font runtime có **3 WOFF2**: Cane Grove VN 400 (Mouse Memoirs Việt hóa) và Cane Mallow VN 400 (Modak Việt hóa) v0.101 theo typography CRAV, Barlow Condensed 700 cho tên sản phẩm carousel và fallback. Hai font Việt hóa được subset Latin + tiếng Việt và nén WOFF2, giữ nguyên glyph còn lại, metrics, hinting và shaping; ZIP/TTF nguồn nằm trong Codex ngoài repo, hash và version lưu trong manifest/provenance. [Bảng đối chiếu từng section](docs/storefront-foundations.md#font-và-token) ghi rõ vai trò và cách tái tạo font. Intro tái sử dụng chín SVG sản phẩm, không thêm ảnh riêng; metadata gốc và giấy phép được giữ cùng font. Số liệu đợt dọn asset ngày 14/10/2026 là 44 PNG, 68 SVG; các lần cập nhật sau được ghi trong manifest.

Chạy `node scripts/design/audit-public-assets.mjs` để xem dung lượng, SHA-256 và nơi tham chiếu từng file. Kiểm kê đối chiếu alias với code, CSS, font và script thiết kế; khai báo trong manifest hoặc registry tự nó không được tính là sử dụng. Khóa động chưa suy ra được được giữ thận trọng và báo riêng. Khi sửa token, chạy `node scripts/design/generate-storefront-tokens.mjs`.

## Cấu trúc và nguồn

- Route ghép section; phần riêng nằm trong `src/app/(storefront)/_components/` hoặc `products/_components/`.
- Header/footer/menu ở `src/components/storefront/layout/`; Taste dùng chung ở `components/storefront/sections/`.
- Product Card và cart/state/dữ liệu ở `src/features/storefront/`; mắt ở `components/storefront/motion/eyes/` và `lib/motion/`.
- Font/alias/token ở `src/config/storefront/`; reset và CSS token ở `src/styles/storefront/`.

Đọc [AGENTS.md](AGENTS.md), [Cane structure skill](.agents/skills/cane-repo-structure/SKILL.md) và guide đúng phiên bản trong `node_modules/next/dist/docs/` trước khi sửa Next.js. Rule Turbopack chỉ xử lý `globals.css` bằng Tailwind; mở rộng sang mọi CSS làm mất export của CSS Modules.

[Nguồn thiết kế](docs/storefront-design-source.md), [foundations](docs/storefront-foundations.md), [kế hoạch/kết quả](docs/storefront-fe-implementation-plan.md), [mapping](docs/design/storefront-implementation-map.md), [QA](docs/design/storefront-qa.md).

## Phạm vi hiện tại

WP02 giữ giao diện, design token, asset và motion hiện tại. Catalog có chín SKU/quy cách được chủ dự án chốt; ly 500 ml gồm đá, số lượng đếm đơn vị bán. Giá VND và thông tin cửa hàng đã nối GET `/api/v1/prices` và `/api/v1/shop` qua API BE; nội dung sản phẩm vẫn do FE quản lý. Card và giỏ dùng chung query giá trong memory, làm mới khi mount/focus/mở giỏ; có trạng thái loading, lỗi và retry. Khi thiếu/sai giá, tràn phép tính tiền hoặc refetch lỗi, toàn bộ tổng tham khảo hiện `—`; tổng hợp lệ không gồm phí giao và không giữ hàng.

Giỏ giữ khi chuyển route/reload với payload version 1 chỉ SKU/số lượng, không lưu giá, thông tin khách hoặc response API. Tổng số lượng được cộng chính xác bằng `BigInt` cục bộ rồi chuyển thành chuỗi hiển thị; quantity lưu từng dòng vẫn là số nguyên an toàn. Checkout còn là concept; quote/place/thanh toán thật thuộc WP03. Xem [runbook WP02 hiện hành](docs/wp02-storefront.md); [hồ sơ WP02-01/02](docs/wp02-01-02-verification.md) giữ bằng chứng lịch sử của giai đoạn chuẩn hóa catalog.

Intro 1 chạy mỗi lần mở/reload tài liệu; Intro 2 chạy khi nhấn liên kết giữa `/` và `/products`. Nội dung hydrate phía sau curtain nhưng entrance chỉ bắt đầu sau khi intro kết thúc. Back/Forward và anchor cùng trang đi trực tiếp theo CRAV; reveal chạy một lần mỗi lượt vào route, scrub/parallax đảo chiều theo scroll. Reduced motion và không-JS giữ toàn bộ nội dung tĩnh. Chi tiết ở [intro lifecycle](docs/storefront-design-source.md#runtime-intro).

Keyframe và trạng thái jelly của Intro 1 lấy từ bản `.fig` gốc. `scripts/design/import-intro-motion.mjs` sinh lại dữ liệu chuyển động và manifest có hash nguồn; parser chỉ dùng lúc nhập thiết kế, không thuộc bundle ứng dụng.
