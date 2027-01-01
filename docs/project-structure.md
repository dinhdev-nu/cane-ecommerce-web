# Cấu trúc dự án Cane Frontend

Cane Frontend dùng Next.js App Router. Storefront và Admin mỗi bên sở hữu document, giao diện và luồng dữ liệu riêng. Các cây bên dưới mô tả thư mục đang dùng và chỉ rõ những file đầu mối để lần theo từng luồng.

- [Gốc repo](#gốc-repo)
- [Route và layout](#route-và-layout)
- [Giao diện và feature](#giao-diện-và-feature)
- [Dữ liệu, cấu hình và tài nguyên](#dữ-liệu-cấu-hình-và-tài-nguyên)
- [Bắt đầu một thay đổi](#bắt-đầu-một-thay-đổi)
- [Kiểm thử và CI](#kiểm-thử-và-ci)

## Gốc repo

```text
.
├── .github/workflows/frontend-ci.yml      # CI, catalog contract và Playwright
├── docs/
│   ├── project-structure.md               # Bản đồ source và quy ước tổ chức
│   ├── storefront.md                      # Tích hợp Storefront với Backend
│   ├── admin.md                           # Bảo trì, quyền và kiểm thử Admin
│   ├── design-assets.md                   # Nguồn thiết kế, font và motion
│   ├── design/
│   │   ├── storefront-figma-nodes.json
│   │   ├── storefront-assets.json
│   │   ├── admin-assets.json
│   │   ├── font-sources.json
│   │   └── font-glyph-coverage.json
│   └── asset/readme/                      # Media dùng cho README
├── public/                                # Asset được phục vụ bởi ứng dụng
├── scripts/
│   ├── catalog/                           # Kiểm catalog với contract đã ghim
│   ├── design/                            # Sinh token, nhập và kiểm asset
│   └── seo/                               # Nguồn và script xuất asset thương hiệu
├── src/                                   # Mã ứng dụng
├── tests/                                 # Unit, E2E và fixture
├── tooling/eslint/                        # Workspace riêng cho cấu hình lint
├── patches/                               # Bản vá dependency và lý do giữ chúng
├── .env.example                           # Mẫu cấu hình local
├── next.config.ts                         # API rewrite, header và cấu hình Next.js
├── package.json                           # Lệnh và phiên bản công cụ
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── tsconfig.json                          # Alias @/* → src/*
├── eslint.config.mjs
├── playwright.config.ts
└── README.md
```

Lệnh phát triển, build và kiểm tra chạy từ gốc repo bằng pnpm. Giữ cấu hình lint trong workspace `tooling/eslint/` và giữ dependency công cụ ngoài mã runtime. Lý do và điều kiện gỡ bản vá GSAP nằm cạnh patch. [Khởi chạy và đóng góp](../README.md) · [Bản vá dependency](../patches/README.md)

## Route và layout

Storefront dùng tiếng Việt mặc định ở các đường dẫn gốc. Tiếng Anh dùng mã `en` và đường dẫn `/en`. Các route trong `src/app/en/` dùng chung nội dung và bố cục ở `src/app/(storefront)/`. Route truyền ngôn ngữ cho các section, `LocaleProvider` cung cấp cùng giá trị cho các phần tương tác. Dùng `localizedPath` trong `src/lib/storefront-locale.ts` cho liên kết nội bộ. Bộ chuyển ngôn ngữ trong menu giữ đường dẫn trang, tham số truy vấn và fragment. Admin và địa chỉ API giữ nguyên.

Đổi VI/EN giữa hai root layout sẽ tải lại trang. Contact và Checkout dùng `useLocaleDraft` để báo cho menu biết khi nào cần hỏi trước khi bỏ nội dung chưa gửi. `LocaleProvider` chỉ giữ cờ trạng thái trong bộ nhớ. Với đơn đang gửi hoặc chưa rõ kết quả, Checkout tiếp tục dùng cảnh báo `beforeunload` để tránh hỏi hai lần.

```text
src/app/
├── (storefront)/
│   ├── layout.tsx                         # Root layout riêng, có header, footer và overlay
│   ├── page.tsx                           # /
│   ├── _components/                       # Hero, Classics, Journey và section riêng của Landing
│   ├── products/
│   │   ├── page.tsx                       # /products
│   │   └── _components/                   # Hero và phần ghép catalog riêng của trang
│   ├── contact/
│   │   ├── page.tsx                       # /contact
│   │   └── _components/                   # Hero và form của Contact
│   ├── story/
│   │   ├── page.tsx                       # /story
│   │   └── _components/                   # Phần mở đầu và năm chặng thương hiệu
│   ├── privacy/
│   │   ├── page.tsx                       # /privacy
│   │   └── privacy.module.css
│   └── orders/
│       └── view/
│           ├── page.tsx                   # /orders/view
│           └── _components/               # Nền của trang xem đơn
├── en/                                    # Bản tiếng Anh của các trang Storefront
├── (admin)/
│   ├── layout.tsx                         # Root layout riêng, có theme và AdminProvider
│   └── admin/
│       ├── page.tsx                       # /admin → /admin/orders
│       ├── login/
│       │   └── page.tsx                   # /admin/login
│       └── (protected)/
│           ├── layout.tsx                 # Kiểm phiên phía server và ghép AdminShell
│           ├── error.tsx
│           ├── orders/
│           │   └── page.tsx               # /admin/orders
│           ├── stock/
│           │   └── page.tsx               # /admin/stock
│           └── settings/
│               └── page.tsx               # /admin/settings
├── _components/                           # UI và motion riêng của global 404
├── global-not-found.tsx                   # Document 404 cho URL không khớp route
├── manifest.ts
├── robots.ts
├── sitemap.ts
├── favicon.ico
└── apple-icon.png
```

- Route group chỉ tổ chức source. Các root layout tự khai báo `html`, `body` và nạp CSS toàn cục, font, metadata, provider của khu vực. Điều hướng giữa Storefront và Admin đi qua document. Global 404 tự dựng document và dùng phần giao diện/motion cần thiết của Storefront.
- `page.tsx` và `layout.tsx` ghép màn hình, khai báo metadata khi cần và điều phối dữ liệu phía server phù hợp với route. Dùng Server Component cho nội dung có thể dựng trên server. Giới hạn Client Component ở phần tương tác cần browser, state hoặc effect.
- `_components/` chứa UI, CSS Module, dữ liệu hoặc motion chỉ phục vụ route đó. Giữ data desktop và mobile cạnh cùng thành phần khi cùng nội dung. Dùng tên file kebab-case theo mục đích, giữ các tên đặc biệt của Next.js cho route.
- Our Story dùng `/story` cho tiếng Việt và `/en/story` cho tiếng Anh. Liên kết menu, footer, canonical và sitemap theo cùng quy ước.
- Trong `story/_components/`, `story-timeline-motion.tsx` quản lý đường ray và artwork di chuyển; `story-chapter-reveals.ts` quản lý hiệu ứng xuất hiện riêng của title, ảnh và mô tả. Hai phần dùng chung vòng đời media/context và chỉ chạy khi người dùng cho phép chuyển động.
- Guard trong `(protected)` phục vụ điều hướng và ghép shell. Backend xác thực và kiểm quyền ở các endpoint quản trị. `robots`, metadata và header `noindex` điều khiển lập chỉ mục.

## Giao diện và feature

```text
src/components/
├── storefront/
│   ├── layout/                            # Header, menu, footer và điểm ghép overlay
│   ├── sections/                          # Section biên tập dùng qua nhiều route
│   ├── ui/                                # Dialog, artwork, nhãn, ảnh theo viewport
│   ├── seo/                               # Structured data
│   └── motion/
│       ├── scene/                         # StorefrontMotion, prepaint, entrance và refresh
│       ├── intro/                         # Intro đầu document, readiness và interaction lock
│       ├── transition/                    # Curtain, phân loại điều hướng và chờ route đích
│       ├── scroll/                        # Smooth scroll và hàng đợi cuộn đến đích
│       ├── reveal/                        # Chuẩn bị và reveal chữ
│       ├── panels/                        # Mở, đóng panel và chuyển nội dung giỏ, checkout, đơn hàng
│       ├── buttons/                       # Morph artwork của nút
│       ├── eyes/                          # Điều khiển hướng nhìn
│       ├── waves/                         # Sóng chuyển tiếp giữa các section
│       ├── stickers/                      # Bề mặt sticker động
│       ├── cursor/                        # Cursor trang trí trên thiết bị phù hợp
│       └── carousel/                      # Autoplay rail và bàn giao về cuộn native
└── admin/
    ├── layout/                            # AdminShell và header
    └── ui/                                # Dialog, notice, pagination, popover và vùng bảng

src/features/
├── storefront/
│   ├── catalog/                           # Danh mục, product card, giá và reveal lưới
│   │   ├── components/
│   │   └── hooks/
│   ├── commerce/                          # UI chung cho giỏ, checkout, đơn hàng và VietQR theo đơn
│   │   └── hooks/                         # Vòng đời ảnh QR trên trình duyệt
│   ├── cart/                              # Cart provider/store, tính tiền và feedback
│   │   └── components/
│   ├── checkout/                          # Form, báo giá, tạo đơn và khôi phục lần gửi
│   │   ├── components/
│   │   └── hooks/
│   ├── orders/                            # Quyền truy cập, tra đơn, thanh toán và yêu cầu hủy
│   │   ├── components/
│   │   └── hooks/
│   ├── shop/                              # Cấu hình cửa hàng công khai và thông tin hỗ trợ
│   │   ├── components/
│   │   └── hooks/
│   └── ui-shell/                          # State và vòng đời đóng/mở panel
└── admin/
    ├── auth/                              # Login, session API và guard phía server
    │   └── components/
    ├── orders/                            # Danh sách, drawer, làm mới và thao tác vòng đời
    │   ├── components/
    │   └── hooks/
    ├── payments/                          # Đối soát, biên nhận và hoàn tiền trong Orders
    │   └── components/
    ├── catalog/                           # Giá, điều chỉnh tồn và sổ biến động tồn
    │   └── components/
    ├── settings/                          # Form và cập nhật cấu hình cửa hàng
    │   └── components/
    └── operations/                        # Form và dữ kiện thao tác ghi Admin
        └── components/
```

| Việc cần làm                     | Nơi đặt và ví dụ                                                                                                                                                                         |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thêm section riêng của một trang | Đặt cạnh route. Landing có `hero-section.tsx` và `use-journey-motion.ts` trong `src/app/(storefront)/_components/`. `products/_components/` giữ phần ghép catalog của trang Products.    |
| Chia sẻ section hoặc UI có style | Dùng `components/<khu-vực>/sections/` cho section biên tập hoặc `ui/` cho primitive có style. `taste-the-goodness-section.tsx` dùng ở Landing và Products. CSS Module đi cùng component. |
| Thêm UI gắn với nghiệp vụ        | Đặt trong `features/<khu-vực>/<nghiệp-vụ>/components/`. `product-card.tsx` thuộc Catalog, `payments-panel.tsx` thuộc Payments và được ghép trong màn Orders.                             |
| Thêm API, hook hoặc validation   | Đặt endpoint, query key, schema và type cạnh feature. UI gọi hook hoặc service phù hợp. Feature checkout có `api.ts`, `schema.ts`, `form.ts` và `hooks/use-checkout-quote.ts`.           |
| Tách logic dùng chung            | Giữ helper, state và type trong feature khi cùng phục vụ một nghiệp vụ. Dùng `src/hooks/` hoặc `src/lib/` cho logic trung tính có nhu cầu dùng chung thực tế.                            |

Giữ chiều phụ thuộc từ route và shell xuống feature, rồi tới transport hoặc module dùng chung. Storefront và Admin dùng client, UI có style và feature của khu vực mình. Khi cần chia sẻ giữa hai khu vực, đưa phần contract hoặc phép tính trung tính xuống module dùng chung và tránh vòng import. Tách file khi phần UI, transport, validation hoặc motion có trách nhiệm độc lập. Handler nhỏ có thể nằm cạnh component.

### Nội dung Storefront bằng tiếng Việt và tiếng Anh

- Đặt bản dịch trong `*-copy.ts` cạnh trang hoặc feature sử dụng. Dùng `satisfies Record<Locale, typeof en>` để TypeScript kiểm tra đủ khóa và kiểu tham số cho cả hai bản. Xem [bản dịch Checkout](../src/features/storefront/checkout/checkout-copy.ts).
- Component chọn `const copy = checkoutCopy[locale]` rồi dùng các khóa theo ý nghĩa. Giữ điều kiện nghiệp vụ trong component hoặc hook. Đưa câu có biến vào hàm trong dictionary, giữ định dạng tiền và thời gian ở formatter. Những khác biệt về vị trí, cách xếp chữ và chuyển động vẫn thuộc giao diện.
- [Shell](../src/components/storefront/shell-copy.ts) chứa nhãn điều hướng và các điều khiển dùng chung. [Commerce](../src/features/storefront/commerce-copy.ts) chứa nhãn có cùng ý nghĩa và cách viết ở nhiều feature mua hàng. Lỗi API tra tại [Checkout](../src/features/storefront/checkout/messages.ts), trạng thái và lịch sử đơn tra tại [Orders](../src/features/storefront/orders/order-labels.ts). Nội dung SEO nằm ở [cấu hình Storefront](../src/config/storefront/localized-site.ts).
- Khi truyền từ Server Component sang Client Component, chỉ truyền dữ liệu có thể tuần tự hóa của ngôn ngữ đang dùng. Nếu nội dung chứa hàm, Client Component import trực tiếp dictionary của feature và chọn bản dịch qua `useLocale()`.

### Vòng đời motion Storefront

- `motion/scene/storefront-motion.tsx` bọc nội dung server trong `main` của từng page. Footer có boundary riêng. `StorefrontMotionProviders` ghép phần chạy một lần theo document như intro, curtain, cursor và smooth scroll. Motion chỉ của Landing, chẳng hạn Journey, ở cạnh route.
- `motion/transition/` điều phối curtain và readiness của route đích. Next.js có thể giữ DOM route cũ ở trạng thái ẩn. Chờ đúng `main[data-page-path]` đang hiện và có marker ready trước khi nhả gate. `StorefrontMotion` chạy animation chữ và hình khi sóng đang mở. Cuộn trang và dialog vẫn chờ curtain hoàn tất. Điều hướng anchor cùng trang và Back/Forward giữ hành vi riêng.
- `motion/scene/motion-prepaint.tsx` chuẩn bị gate trước paint. Giữ trạng thái tĩnh đầy đủ khi reduced motion hoặc chưa có JavaScript và giữ đường thoát khi chunk/ảnh lỗi. Đăng ký callback trong context `useGSAP` hoặc `matchMedia` tương ứng. Dọn tween, listener, observer, RAF và timer khi context kết thúc.
- Intro chạy một lần theo document. Track, nhịp phát và geometry nằm trong `src/lib/motion/`, còn controller và readiness nằm trong `motion/intro/`. Intro và chuyển trang dùng chung `motion/transition/curtain-waves.ts` để vẽ sóng. `lib/motion/document-transition.ts` hỗ trợ tiếp nối curtain qua document khi rời global 404. Khi sửa animation chữ, giữ accessible label và trả DOM chữ về dạng ban đầu lúc reveal xong. Khi sửa loop, giữ cơ chế tạm dừng ngoài viewport hoặc khi tab ẩn.
- `features/storefront/ui-shell/` sở hữu panel đang mở hoặc đang exit và tham chiếu đến nền chung. `useStorefrontDialog` chuyển thao tác chạm nền và phím Esc cho panel đang mở quyết định có thể đóng hay không. Giữ scroll lock qua lúc exit, rồi bàn giao đích cuộn cho `motion/scroll/`. Feature Catalog giữ reveal/pulse của product card và Cart giữ feedback thêm hàng.
- CSS quyết định bố cục. Dùng chung các mốc `48rem` và `64.0625rem` từ `responsive.css` và `lib/motion/media.ts`. `ResponsiveArtwork` phục vụ ảnh trong flow. `Artwork` và `Artboard` giữ nhóm tọa độ Figma. Animate lớp trong để giữ vị trí thiết kế của lớp ngoài. [Tài nguyên thiết kế và motion](design-assets.md)
- Pure Goodness của Landing dùng một bố cục flow cho mọi kích thước; CSS Module cạnh section giữ vị trí ảnh và mốc `64.0625rem`. `pure-goodness-motion.tsx` chỉ sở hữu parallax ảnh của section, còn reveal từng dòng chữ dùng controller chung.

## Dữ liệu, cấu hình và tài nguyên

```text
src/
├── providers/
│   ├── storefront/
│   │   ├── storefront-providers.tsx
│   │   ├── storefront-query-provider.tsx
│   │   └── storefront-motion-providers.tsx
│   └── admin/
│       ├── admin-provider.tsx
│       ├── navigation-provider.tsx
│       └── feedback-provider.tsx
├── services/http/
│   ├── json.ts
│   ├── public-client.ts
│   ├── public-write.ts
│   ├── guest-client.ts
│   └── admin/client.ts
├── config/
│   ├── storefront/                        # Site, metadata, font, alias asset, intro và token
│   └── admin/                             # Nhãn catalog và alias icon
├── constants/
│   └── storefront-navigation.ts
├── hooks/                                 # Hydration, overlay background và scroll lock
├── lib/
│   ├── money.ts
│   └── motion/                            # Media query, track, geometry và preset
└── styles/
    ├── storefront/                        # Globals, token, breakpoint và section CSS
    └── admin/                             # Globals và theme

public/
├── fonts/storefront/                      # Font runtime và giấy phép
│   ├── barlow-condensed/
│   ├── modak/
│   └── mouse-memoirs/
├── images/
│   ├── products/
│   └── storefront/
├── seo/                                   # Asset thương hiệu cho OG và manifest
└── svg/
    ├── admin/
    ├── decorations/
    │   ├── classics/
    │   ├── gaze/
    │   └── hero/
    ├── icons/
    └── products/
```

- Cùng origin, `next.config.ts` chuyển tiếp danh sách endpoint cho phép tới BE. `services/http/` giữ transport, parse lỗi và các cơ chế HTTP chung. Các feature sở hữu endpoint, kiểu dữ liệu và validation của nghiệp vụ. Dùng public client cho catalog/shop, public write cho checkout, guest client cho token đơn và Admin client cho phiên quản trị.
- Storefront tạo QueryClient theo provider tree. Cart giữ store theo provider và chỉ lưu SKU/số lượng qua tải lại. Giá và tồn lấy từ Backend. Order access giữ token xem đơn trong bộ nhớ. Catalog dùng server content bao quanh phần giá/tương tác nhỏ phía client. [Bảo trì Storefront](storefront.md)
- `admin-provider.tsx` quản lý QueryClient, phiên, client và vòng đời cache theo identity/epoch. `auth/server.ts` xử lý guard phía server. Transport Admin dùng cookie cùng origin và CSRF theo hợp đồng. Khi mất quyền hoặc đổi phiên, dọn request, cache và trạng thái cũ. Giữ thao tác POST và lần thử lại theo dữ kiện/idempotency key của thao tác. [Bảo trì Admin](admin.md)
- Asset runtime nằm trong `public/`. Manifest Figma, font và checksum nằm trong `docs/design/`. Asset README nằm trong `docs/asset/readme/`. Nguồn/export SEO nằm trong `scripts/seo/`, bộ sinh token và kiểm manifest nằm trong `scripts/design/`. Khi đổi SKU hoặc đơn vị bán, cập nhật theo contract BE do `scripts/catalog/catalog-source.json` ghim và kiểm bằng `pnpm check:catalog`. [Quy trình đồng bộ SKU](storefront.md#đồng-bộ-sku-với-be)

## Bắt đầu một thay đổi

1. **Thêm section mới vào Products.** Bắt đầu tại `src/app/(storefront)/products/page.tsx`. Đặt nội dung và CSS riêng ở `products/_components/`. Nếu thêm một section biên tập dùng ở nhiều route, dùng `components/storefront/sections/`. Nếu thêm hiển thị giá hoặc nút sản phẩm, tìm Catalog trước.
2. **Thay đổi bước báo giá hoặc đặt đơn.** `components/storefront/layout/site-overlays.tsx` ghép overlay. Từ `features/storefront/checkout/components/checkout-dialog.tsx`, lần tới `hooks/use-checkout-quote.ts` hoặc `hooks/use-checkout.ts`, rồi tới `checkout/api.ts` và `services/http/public-write.ts`. Tra quy tắc xác nhận giá và retry trước khi đổi UI hoặc mutation.
3. **Thêm thao tác kho của Admin.** Bắt đầu từ `/admin/stock`, qua `features/admin/catalog/components/catalog-screen.tsx` và `stock-adjustment.tsx`. Dùng `catalog/api.ts` cho endpoint nghiệp vụ, `operations/` cho intent/form dùng lại và `services/http/admin/client.ts` cho transport. Rà quyền trên BE, trạng thái chưa rõ kết quả và dữ liệu làm mới sau ghi.

Tra đặc tả Cane-MVP khi thay đổi hành vi sản phẩm, giao diện đã duyệt hoặc hợp đồng API. Đọc tài liệu của phiên bản Next.js cài trong `node_modules/next/dist/docs/` khi thay đổi route, layout hoặc ranh giới server/client. [Đặc tả Cane-MVP](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/README.md) · [Hướng dẫn đóng góp](../CONTRIBUTING.md)

## Kiểm thử và CI

```text
tests/
├── unit/
│   ├── storefront/                        # Cart, checkout, orders, SEO và motion
│   └── admin/                             # Catalog, transport và preview
├── e2e/
│   ├── storefront/
│   │   ├── helpers/                       # Tương tác browser và đo lifecycle/bộ nhớ
│   │   ├── checkout.spec.ts
│   │   ├── checkout-real.spec.ts
│   │   ├── lifecycle.spec.ts
│   │   ├── memory.spec.ts
│   │   └── README.md
│   └── admin/
│       ├── helpers.ts
│       ├── real-api.spec.ts
│       ├── stock-settings.spec.ts
│       └── ui-accessibility.spec.ts
└── fixtures/
    └── storefront/                        # Dữ liệu thử catalog, checkout và đơn
```

- Dùng `pnpm lint`, `pnpm typecheck`, `pnpm format:check` và `pnpm test:unit` theo phạm vi thay đổi. Với đổi route hoặc UI, kiểm URL, bàn phím, desktop/mobile và reduced motion. Giữ mock, seed và helper kiểm thử trong `tests/` hoặc môi trường thử.
- `playwright.config.ts` cấu hình project Storefront desktop/mobile/memory và Admin desktop/mobile. Workflow `frontend-ci.yml` kiểm catalog BE, lint, type, format, unit, asset, build và chạy các project Storefront. Admin E2E dùng project riêng với BE và dữ liệu local. [Kiểm Admin local](admin.md#kiểm-local) · [Playwright Storefront](../tests/e2e/storefront/README.md)
