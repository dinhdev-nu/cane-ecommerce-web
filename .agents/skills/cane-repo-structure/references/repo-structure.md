# Cấu trúc tham chiếu của Cane Ecommerce

Cây dưới đây do người dùng cung cấp làm định hướng tổ chức repo. Đây là cấu trúc mục tiêu, không phải danh sách file đang tồn tại. `cane/` tương ứng root repo hiện tại, không tạo thêm thư mục `cane` bên trong repo.

Chỉ tạo phần cần cho công việc. Được thêm, sửa, tách hoặc di chuyển file/thư mục khi nhu cầu thực tế vượt cây này; cập nhật những thay đổi kiến trúc có ý nghĩa tại đây và trong `../SKILL.md`. Chi tiết phụ thuộc phiên bản Next.js phải đối chiếu `node_modules/next/dist/docs/`.

Các thư viện, test runner và luật ESLint được nhắc trong cây là định hướng khi triển khai, không khẳng định chúng đã được cài hoặc cấu hình. Không cài hay dựng scaffold chỉ để đủ cây.

```text
cane/
├── assets/
│   └── readme/                           # Banner, demo, logo và GIF của README; không phục vụ qua app
├── public/
│   ├── seo/                              # PNG thương hiệu cho OG/manifest; export từ scripts/seo, ngoài inventory Figma
│   ├── images/
│   │   ├── products/
│   │   └── storefront/
│   ├── svg/
│   │   ├── products/
│   │   ├── decorations/
│   │   └── icons/
│   └── fonts/
│       └── storefront/                     # Font tùy biến của storefront (nếu self-host)
│
├── src/
│   ├── app/
│   │   │                                   # KHÔNG có app/layout.tsx (multiple root layouts)
│   │   ├── global-not-found.tsx            # 404 cho URL không khớp route nào, tự có <html><body>
│   │   │                                   # (cần bật experimental.globalNotFound tùy phiên bản Next)
│   │   ├── _components/                   # Server content và motion riêng của global 404
│   │   ├── global-error.tsx                # Lỗi cấp gốc, tự có <html><body>, style tối giản độc lập
│   │   ├── robots.ts                       # Loại /admin khỏi crawling
│   │   ├── sitemap.ts                      # Chỉ các URL công khai
│   │   ├── icon.png                        # Favicon storefront
│   │   │
│   │   ├── (storefront)/
│   │   │   ├── layout.tsx                  # ROOT LAYOUT #1: <html lang="vi"><body>
│   │   │   │                               #   import styles/storefront/globals.css
│   │   │   │                               #   next/font storefront, providers, header/footer
│   │   │   ├── error.tsx
│   │   │   ├── not-found.tsx               # 404 khi gọi notFound() trong storefront
│   │   │   ├── page.tsx                    # Landing /
│   │   │   ├── _components/                # Section riêng của Landing
│   │   │   │   ├── hero-section.tsx
│   │   │   │   ├── product-slider-section.tsx
│   │   │   │   ├── freshly-pressed-section.tsx
│   │   │   │   └── ...
│   │   │   ├── products/
│   │   │   │   ├── page.tsx                # /products
│   │   │   │   ├── loading.tsx
│   │   │   │   └── _components/
│   │   │   │       ├── product-grid.tsx
│   │   │   │       └── product-filters.tsx
│   │   │   ├── contact/
│   │   │   │   ├── page.tsx                # /contact; ghép hero và Taste dùng chung
│   │   │   │   └── _components/            # Hero, form và motion riêng Contact; chưa có API gửi
│   │   │   └── orders/
│   │   │       └── view/
│   │   │           ├── page.tsx            # /orders/view, link riêng từ email
│   │   │           └── _components/
│   │   │               └── order-view.tsx
│   │   │
│   │   └── admin/
│   │       ├── layout.tsx                  # ROOT LAYOUT #2: <html lang="vi"><body>
│   │       │                               #   import styles/admin/globals.css
│   │       │                               #   next/font admin, admin-providers, metadata noindex
│   │       ├── icon.png                    # Favicon admin (tùy chọn)
│   │       ├── error.tsx
│   │       ├── not-found.tsx
│   │       ├── login/
│   │       │   └── page.tsx                # /admin/login
│   │       └── (dashboard)/
│   │           ├── layout.tsx              # Kiểm tra phiên (UX) + admin shell
│   │           ├── page.tsx                # /admin, tổng quan cơ bản
│   │           ├── loading.tsx
│   │           ├── products/
│   │           │   ├── page.tsx            # /admin/products
│   │           │   ├── new/
│   │           │   │   └── page.tsx
│   │           │   └── [productId]/
│   │           │       └── page.tsx
│   │           ├── inventory/
│   │           │   └── page.tsx            # /admin/inventory
│   │           └── orders/
│   │               ├── page.tsx            # /admin/orders
│   │               └── [orderId]/
│   │                   └── page.tsx        # Chi tiết + xử lý + thanh toán
│   │
│   ├── proxy.ts                            # (Next 16) hoặc middleware.ts: chặn /admin/* khi chưa có phiên
│   │                                       # Cũng là nơi thêm header noindex cho /admin
│   │
│   ├── components/
│   │   ├── storefront/
│   │   │   ├── layout/
│   │   │   │   ├── storefront-shell.tsx
│   │   │   │   ├── site-header.tsx
│   │   │   │   ├── site-footer.tsx
│   │   │   │   ├── menu-overlay.tsx
│   │   │   │   └── site-overlays.tsx       # Điều phối menu/cart/checkout/order
│   │   │   ├── ui/                         # Thiết kế theo Figma
│   │   │   │   ├── button.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   ├── select.tsx
│   │   │   │   ├── dialog.tsx
│   │   │   │   ├── quantity-selector.tsx
│   │   │   │   └── outlined-title.tsx
│   │   │   ├── sections/                   # Section dùng lại giữa các route storefront
│   │   │   │   └── taste-the-goodness-section.tsx # CSS Module bên cạnh; không chứa cart/API
│   │   │   └── motion/
│   │   │       ├── intro/
│   │   │       │   ├── initial-intro.tsx
│   │   │       │   └── use-initial-intro.ts
│   │   │       ├── transition/
│   │   │       │   ├── page-transition.tsx
│   │   │       │   └── use-page-transition.ts
│   │   │       ├── panels/
│   │   │       │   └── use-panel-motion.ts # GSAP presentation, interrupt/exit/reduced motion
│   │   │       ├── buttons/
│   │   │       │   └── use-blob-morph.ts   # SVG CTA, MorphSVG tải khi hover/focus
│   │   │       ├── scene/                 # Boundary nội dung đã hydrate, orchestration text/art
│   │   │       ├── reveal/                # SplitText và glyph SVG; không chứa layout section
│   │   │       ├── waves/                 # Inline SVG, contour và stretch quanh mép nối
│   │   │       ├── stickers/              # Peel và ánh sáng CTA
│   │   │       ├── scroll/                # Lenis, anchor và phối hợp scroll lock
│   │   │       ├── cursor/                # Rope con trỏ desktop; không thay con trỏ native
│   │   │       ├── carousel/              # Autoplay rail với pause/reduced motion
│   │   │       └── eyes/
│   │   │           ├── banner-eyes.tsx      # Hero blink; dùng cùng asset/geometry desktop và mobile
│   │   │           ├── animated-eyes.tsx
│   │   │           └── use-eye-tracking.ts
│   │   │
│   │   ├── admin/
│   │   │   ├── layout/
│   │   │   │   ├── admin-shell.tsx
│   │   │   │   ├── admin-sidebar.tsx
│   │   │   │   ├── admin-header.tsx
│   │   │   │   └── admin-page-header.tsx
│   │   │   └── ui/                         # Wrapper thư viện UI admin
│   │   │       ├── data-table.tsx
│   │   │       ├── confirm-dialog.tsx
│   │   │       ├── form-field.tsx
│   │   │       └── status-badge.tsx
│   │   │
│   │   └── shared/                         # CHỈ headless/không style: icon trung tính, logic UI thuần
│   │       └── ...                         # Không đặt button/input/dialog có style ở đây
│   │
│   ├── features/
│   │   ├── storefront/
│   │   │   ├── catalog/
│   │   │   │   ├── components/
│   │   │   │   │   ├── product-card.tsx
│   │   │   │   │   └── product-details-dialog.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   ├── use-products.ts
│   │   │   │   │   └── use-product.ts
│   │   │   │   ├── api.ts
│   │   │   │   ├── query-keys.ts
│   │   │   │   ├── types.ts
│   │   │   │   └── utils.ts
│   │   │   │
│   │   │   ├── cart/
│   │   │   │   ├── components/
│   │   │   │   │   ├── cart-drawer.tsx
│   │   │   │   │   ├── cart-item.tsx
│   │   │   │   │   ├── floating-cart-button.tsx
│   │   │   │   │   └── cart-feedback.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   └── use-cart.ts
│   │   │   │   ├── store.ts                # Factory Zustand cart store
│   │   │   │   ├── cart-provider.tsx       # Instance + hydrate giỏ lưu cục bộ
│   │   │   │   ├── types.ts
│   │   │   │   └── utils.ts
│   │   │   │
│   │   │   ├── checkout/
│   │   │   │   ├── components/
│   │   │   │   │   ├── checkout-dialog.tsx  # Details/Review và kết quả đặt; giữ token storefront
│   │   │   │   │   ├── checkout-overlay.tsx
│   │   │   │   │   ├── recipient-form.tsx
│   │   │   │   │   ├── fulfillment-selector.tsx
│   │   │   │   │   ├── delivery-address-form.tsx
│   │   │   │   │   ├── payment-method-selector.tsx
│   │   │   │   │   ├── order-summary.tsx
│   │   │   │   │   └── order-result.tsx     # Kết quả của POST /orders, chưa là trang xem đơn
│   │   │   │   ├── hooks/
│   │   │   │   │   ├── use-checkout.ts
│   │   │   │   │   ├── use-checkout-quote.ts
│   │   │   │   │   ├── use-resolve-address.ts
│   │   │   │   │   └── use-create-order.ts
│   │   │   │   ├── api.ts
│   │   │   │   ├── query-keys.ts
│   │   │   │   ├── schema.ts
│   │   │   │   ├── types.ts
│   │   │   │   └── utils.ts
│   │   │   │
│   │   │   ├── orders/
│   │   │   │   ├── components/
│   │   │   │   │   ├── order-detail.tsx    # Chi tiết/link riêng WP05, dùng lại trong page/modal
│   │   │   │   │   ├── order-detail-dialog.tsx
│   │   │   │   │   └── order-status.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   ├── use-guest-order.ts
│   │   │   │   │   └── use-order-access.ts # Token link riêng, giữ trong memory
│   │   │   │   ├── api.ts
│   │   │   │   ├── query-keys.ts
│   │   │   │   └── types.ts
│   │   │   │
│   │   │   ├── payments/
│   │   │   │   ├── components/
│   │   │   │   │   ├── bank-transfer-instructions.tsx
│   │   │   │   │   └── payment-status.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   └── use-start-payment.ts
│   │   │   │   ├── api.ts
│   │   │   │   └── types.ts
│   │   │   │
│   │   │   └── ui-shell/                   # State overlay storefront (menu/cart/checkout/order)
│   │   │       ├── store.ts                # Factory store
│   │   │       ├── storefront-ui-provider.tsx
│   │   │       └── types.ts
│   │   │
│   │   └── admin/
│   │       ├── auth/
│   │       │   ├── components/
│   │       │   │   ├── login-form.tsx
│   │       │   │   └── auth-guard.tsx
│   │       │   ├── hooks/
│   │       │   │   ├── use-session.ts
│   │       │   │   ├── use-login.ts
│   │       │   │   └── use-logout.ts
│   │       │   ├── api.ts
│   │       │   ├── query-keys.ts
│   │       │   ├── schema.ts
│   │       │   └── types.ts
│   │       │
│   │       ├── dashboard/
│   │       │   ├── components/
│   │       │   │   ├── order-summary-cards.tsx
│   │       │   │   └── recent-orders.tsx
│   │       │   ├── hooks/
│   │       │   │   └── use-dashboard.ts
│   │       │   ├── api.ts
│   │       │   ├── query-keys.ts
│   │       │   └── types.ts
│   │       │
│   │       ├── products/
│   │       │   ├── components/
│   │       │   │   ├── products-table.tsx
│   │       │   │   ├── product-form.tsx
│   │       │   │   └── product-image-field.tsx
│   │       │   ├── hooks/
│   │       │   │   ├── use-admin-products.ts
│   │       │   │   └── use-save-product.ts
│   │       │   ├── api.ts
│   │       │   ├── query-keys.ts
│   │       │   ├── schema.ts
│   │       │   └── types.ts
│   │       │
│   │       ├── inventory/
│   │       │   ├── components/
│   │       │   │   ├── inventory-table.tsx
│   │       │   │   └── stock-adjustment-dialog.tsx
│   │       │   ├── hooks/
│   │       │   │   ├── use-inventory.ts
│   │       │   │   └── use-adjust-stock.ts
│   │       │   ├── api.ts
│   │       │   ├── query-keys.ts
│   │       │   ├── schema.ts
│   │       │   └── types.ts
│   │       │
│   │       ├── orders/
│   │       │   ├── components/
│   │       │   │   ├── orders-table.tsx
│   │       │   │   ├── order-filters.tsx
│   │       │   │   ├── order-detail.tsx
│   │       │   │   ├── order-actions.tsx
│   │       │   │   └── order-event-list.tsx
│   │       │   ├── hooks/
│   │       │   │   ├── use-admin-orders.ts
│   │       │   │   ├── use-admin-order.ts
│   │       │   │   └── use-order-action.ts
│   │       │   ├── api.ts
│   │       │   ├── query-keys.ts
│   │       │   ├── schema.ts
│   │       │   └── types.ts
│   │       │
│   │       └── payments/
│   │           ├── components/
│   │           │   ├── order-payments.tsx
│   │           │   ├── confirm-payment-dialog.tsx
│   │           │   └── confirm-refund-dialog.tsx
│   │           ├── hooks/
│   │           │   ├── use-confirm-payment.ts
│   │           │   └── use-confirm-refund.ts
│   │           ├── api.ts
│   │           ├── schema.ts
│   │           └── types.ts
│   │
│   ├── hooks/                              # Hooks thật sự dùng chung, không phụ thuộc style
│   │   ├── use-media-query.ts
│   │   ├── use-reduced-motion.ts
│   │   └── use-scroll-lock.ts
│   │
│   ├── providers/
│   │   ├── shared/
│   │   │   └── query-provider.tsx          # Tạo QueryClient, cấu hình nền tảng
│   │   ├── storefront/
│   │   │   └── storefront-providers.tsx    # Query + cart + storefront UI
│   │   └── admin/
│   │       └── admin-providers.tsx         # Query + theme/toast/registry của thư viện admin
│   │
│   ├── services/
│   │   └── http/
│   │       ├── client.ts                   # HTTP nền tảng, timeout, parse lỗi
│   │       ├── errors.ts
│   │       ├── storefront/
│   │       │   ├── public-client.ts        # API catalog/checkout
│   │       │   └── guest-client.ts         # API đơn riêng với access token
│   │       └── admin/
│   │           └── admin-client.ts         # API nhân viên, cookie/CSRF theo BE
│   │
│   ├── types/
│   │   ├── api.ts                          # ApiError, Pagination…
│   │   └── commerce.ts                     # Money/các enum thực sự dùng chung
│   │
│   ├── config/
│   │   ├── env.ts                          # Kiểm tra biến môi trường FE
│   │   ├── site.ts                         # Tên shop, metadata, thông tin công khai
│   │   ├── storefront/
│   │   │   ├── fonts.ts                    # next/font cho storefront, chỉ import ở (storefront)/layout
│   │   │   ├── assets.ts                   # Alias asset tĩnh, kích thước và node nguồn
│   │   │   └── design-tokens.json          # Token semantic; nguồn sinh CSS token
│   │   └── admin/
│   │       ├── fonts.ts                    # next/font cho admin, chỉ import ở admin/layout
│   │       └── theme.ts                    # Cấu hình theme thư viện admin
│   │
│   ├── constants/
│   │   ├── routes.ts
│   │   └── admin-navigation.ts
│   │
│   ├── lib/
│   │   ├── format.ts                       # Tiền/ngày/số lượng
│   │   ├── storage.ts                      # Tiện ích storage, không lưu token đơn
│   │   └── motion/                         # Chỉ storefront dùng
│   │       ├── intro-config.ts
│   │       ├── intro-physics.ts
│   │       ├── transition-config.ts
│   │       ├── panel-presets.ts            # Nhịp riêng cho menu/cart/checkout
│   │       ├── media.ts                    # Query motion đồng bộ rem breakpoint của CSS
│   │       ├── wave-paths.ts               # Geometry SVG gốc và mép nối cố định
│   │       └── shop-blob.ts                # Path gốc CANE và pose hover
│   │
│   └── styles/
│       ├── storefront/
│       │   ├── globals.css                 # Reset + token + base, chỉ import ở (storefront)/layout
│       │   ├── tokens.css
│       │   ├── responsive.css             # Breakpoint + biến co giãn chung; CSS Module tiêu thụ biến
│       │   └── storefront.module.css
│       └── admin/
│           ├── globals.css                 # Reset/base admin (+ CSS thư viện nếu có), chỉ import ở admin/layout
│           ├── tokens.css
│           └── admin.module.css
│
├── tests/
│   ├── unit/
│   │   ├── storefront/
│   │   │   ├── cart/
│   │   │   └── checkout/
│   │   └── admin/
│   ├── e2e/
│   │   ├── storefront/
│   │   │   ├── checkout.spec.ts
│   │   │   └── guest-order.spec.ts
│   │   └── admin/
│   │       ├── auth.spec.ts
│   │       └── order-processing.spec.ts
│   └── fixtures/
│
├── tooling/
│   └── eslint/                          # Workspace private: rules Next và compiler API tương thích cho lint
├── .env.example
├── docs/
│   ├── design/                            # Snapshot Figma/inventory/hash/crop, ngoài runtime bundle
│   └── storefront-foundations.md
├── scripts/
│   └── design/                            # Công cụ asset/token khi có nhu cầu
├── .gitignore
├── eslint.config.mjs                       # Có luật chặn import chéo (xem bên dưới)
├── next.config.ts
├── tsconfig.json
├── playwright.config.ts
├── vitest.config.ts
├── package.json
├── README.md
└── [lockfile của package manager đã chọn]
```

### Responsive storefront hiện tại

- Typography runtime theo đối chiếu CRAV ngày 29/10/2026: vai trò Mouse Memoirs 400 dùng Cane Grove VN v0.101 cho heading/body, vai trò Modak 400 dùng Cane Mallow VN v0.101 cho brand/kicker/sticker/địa điểm; giữ tên CSS variable cũ. Hai bản Việt hóa đủ bộ chữ Việt, subset Latin/Việt thành WOFF2 và giữ nguyên outline, metrics, hinting, shaping của chữ còn lại; ZIP/TTF nguồn ở ngoài repo trong Codex, hash/version trong manifest và provenance. Giữ metrics chứa dấu của bản mới, chỉ preload Cane Grove VN và kiểm tra line-height/mask khi thay font. Tên sản phẩm carousel Our Classics giữ Barlow Condensed 700 cùng CSS gốc trên desktop/mobile; Barlow vẫn làm fallback cho glyph khác. NEW và nền sticker tự giãn theo chữ/padding, không tách box chữ/nền cố định. Không khôi phục Lilita One, Chewy, Caveat Brush hay Barlow 800 từ snapshot Figma cũ. Bảng từng section nằm ở `docs/storefront-foundations.md`.
- Global 404 dùng `global-not-found.tsx` và `experimental.globalNotFound` của Next 16.4 để giữ HTTP 404 trong kiến trúc nhiều root layout. Document nạp hai font Mouse Memoirs/Modak và globals storefront; dùng chung `StorefrontMotionProviders`, Header/Menu, intro, cursor, curtain và reveal, không nạp cart/footer. Nội dung server và motion riêng nằm trong `app/_components/`, tái sử dụng `ResponsiveArtwork` cùng đủ bốn ảnh bay của footer. Breakpoint bố cục 1025px theo layout chung; nhịp tung ảnh và scale chuyển ở 768px theo Crav. Chừa chiều cao Header ở màn hình ngang; reduced motion hoặc không JavaScript giữ ảnh tĩnh.
- Khi rời global 404 sang route storefront, curtain đóng trước document navigation. Marker session dùng một lần trong `lib/motion/` được prepaint kiểm tra URL/thời hạn rồi tiếp nối curtain và đích cuộn ở document đích; không lặp intro. Watchdog giải phóng gate nếu hydrate/navigation không hoàn tất. Điều hướng giữa các trang thường vẫn dùng router và nhịp intro hiện có.
- Route/menu dùng `constants/storefront-navigation.ts`. Capture handler trong `motion/transition` phân loại một lần: đổi route dùng curtain rồi bàn giao đích cuộn, cùng trang chỉ cuộn, query cùng route/Back/Forward và liên kết native giữ hành vi Next/browser. About/Story/Take Away opt-in URL sạch qua `data-navigation-section`; deep link sản phẩm và skip link vẫn giữ hash. Logo/Home có `data-navigation-top`. `motion/scroll/use-navigation-scroll` sở hữu hàng chờ, đợi menu exit và motion release; dùng chung kiểm tra main đang hiện/ready với curtain, tìm ID trong main đó thay vì DOM Activity ẩn. Giữ state riêng của Next khi cập nhật history. Transaction điều hướng sống qua thay đổi reduced motion, chỉ presentation dừng; trước reveal giữ lựa chọn đầu tiên để tránh nhiều router push đua nhau.
- `src/styles/storefront/responsive.css` là nguồn breakpoint bố cục chung: mobile mặc định, catalog hai cột từ 768px, artboard desktop và catalog ba cột từ 1025px. Gom spacing, cỡ chữ và kích thước shell/panel tại đây; tránh thêm breakpoint riêng trong từng section.
- Các component `mobile-*` và `MobileStory` là trình bày compact cho cả phone/tablet, dùng lại asset/data của desktop. Chỉ đổi presentation đang hiển thị, không bỏ nội dung hoặc ảnh đã duyệt; giữ edge fade của Classics.
- Với Landing compact, co giãn tỷ lệ theo viewport như CRAV đến 1024px, kể cả màn hình ngang; kiểm tra thêm 800×360, 844×390, 1024×1366 và 1366×1024. Từ 1025px dùng lại artboard rộng, không suy ra layout chỉ từ tên thiết bị.
- `MobileStory` nhận spacing riêng qua biến CSS `--story-padding-top`, `--story-padding-bottom`, `--story-gutter` và cỡ tiêu đề `--story-heading-size`. Section thiết lập biến trong CSS Module của mình; không ghi đè trực tiếp padding cùng độ ưu tiên rồi phụ thuộc thứ tự CSS production. Kích thước CTA/header/menu dùng biến chung trong `responsive.css`.
- `ResponsiveArtwork` dành cho ảnh/SVG trong flow với tỷ lệ gốc; `Artwork`/`Artboard` dành cho nhóm tọa độ Figma. CSS Module của section quản lý cách xếp lại nhóm ảnh.
- Artwork eager ở hai layout nhận media query từ `lib/motion/media.ts`; `MediaImage` chọn nguồn bằng `<picture>` và dùng pixel trong suốt cho layout ẩn. Không dùng `sizes=1px` như cách chặn download. Motion của artwork vẫn nhắm vào ảnh bên trong picture để giữ matrix trên lớp ngoài.
- Product card giữ Server Component; tương tác mở thông tin bằng chạm/bàn phím nằm trong `features/storefront/catalog/components/product-info.tsx`. State cart vẫn ở feature cart.

### Motion storefront

- Intro đầu document dùng clock/retiming thuần ở `lib/motion/intro-playback.ts`, jelly/contact blending ở `intro-jelly.ts`, và readiness của ảnh đầu trang ở `motion/intro/intro-page-readiness.ts`. Source Figma lưu nguyên; cấu hình runtime tách riêng. Readiness bắt đầu sớm, scene giảm tốc có giới hạn khi còn tải, chuyển động chờ có cleanup và fail-open.
- Page giữ Server Component và ghép `StorefrontMotion` ngay trong `main`; footer có boundary riêng. `DesignText`, `Artwork` và các section cung cấp marker có chủ đích; controller chỉ chuyển động lớp con để giữ matrix/vị trí thiết kế trên lớp ngoài. SplitText giữ xuống dòng, tạo unit có display phù hợp và giữ accessible label đọc được.
- `MotionPrepaint` trong head bật gate trước lần vẽ đầu; `StorefrontMotion` đánh dấu scope ready sau khi controller đã đặt trạng thái đầu. Gate dùng visibility, không đổi opacity mặc định mà GSAP `from` cần đọc. Không-JS và reduced motion hiện nội dung tĩnh; watchdog tám giây bỏ gate nếu bundle không tải. Nền và chữ của cùng nhãn hero đi trong một nhóm entrance để tránh nền ló ra trước chữ.
- Next 16 Activity có thể giữ DOM route cũ nhưng ẩn nó. Cleanup khi Activity ngừng hoạt động; transition chỉ mở màn khi `main[data-page-path]` của route mới đang hiển thị và có `data-motion-ready`. Không dùng việc DOM tồn tại làm bằng chứng route đã sẵn sàng.
- Route đã hydrate có thể báo ready để mở curtain, nhưng entrance đợi `motion/transition/route-motion` release sau khi curtain kết thúc. Nền và phần tĩnh hiện sẵn phía sau curtain; marker chờ của page chỉ khóa tương tác, không ẩn cả trang. Gate theo scope chỉ ẩn các target animation đến khi controller đã đặt trạng thái đầu, kể cả khi chuyển route sau watchdog; cleanup Activity hủy callback đang chờ. Bộ nhớ reveal nằm trong lần activation của effect, dùng chung qua breakpoint để không replay khi resize; activation tiếp theo replay entrance. Reveal catalog khôi phục opacity/transform do controller sở hữu trước khi thiết lập lượt reveal mới.
- Controller text/art được chuẩn bị sau khi font ready trong lúc curtain còn giữ trang. `entrance-playback` giữ tween tại thời điểm zero và xếp callback reveal đến release; cleanup hủy callback và effect đã chuẩn bị. Không chạy entrance sớm hoặc đổi duration/delay/easing để giảm chi phí khởi tạo ở thời điểm mở màn.
- Intro markup nhỏ được sinh cùng keyframes bởi importer; hook chỉ import controller/player chứa tracks khi tài liệu còn pending và cho phép motion. Reduced motion, watchdog và callback tải muộn phải bỏ qua việc khởi tạo đã bị hủy. Font runtime dùng WOFF2 giữ toàn glyph/metrics/shaping; script nén và hash nguồn nằm trong `scripts/design`/manifest, bản TTF nguồn ở ngoài public (hoặc lịch sử Git).
- `InitialIntro` chỉ chạy một lần trong mỗi tài liệu, kể cả reload trực tiếp `/products`; `MotionPrepaint` bật nó trước paint. Khóa scroll và interaction của nội dung đã hydrate, đợi ảnh critical/font và scope ready rồi mở curtain. Tách source keyframe/contact-flex khỏi renderer và lifecycle; tái sử dụng SVG từ asset manifest qua config storefront, sampler/contact geometry thuần ở `lib/motion`. Asset đối chiếu không dùng trong runtime phải lưu ngoài repo; ghi rõ khác biệt giữa transform nguồn và uốn artwork đã bake. Không đặt `inert` lên route HTML chưa hydrate vì Next có thể stream nội dung sau shell. Header chính báo `data-motion-ready` từ effect của nó; intro chỉ khóa header có marker này, main đã ready và footer có scope đã ready, không coi mọi thẻ header của section là shell đã hydrate. Intro chuyển trang đợi commit, main đúng route đích đang hiện và hydration; timeout ảnh không được mở màn khi route chưa sẵn sàng. Router kẹt được phục hồi bằng document navigation sau curtain. Back/Forward và anchor cùng trang bỏ qua curtain.
- Text reveal chỉ SplitText khi sắp vào viewport và trả lại DOM chữ gốc sau entrance; không giữ mask/ResizeObserver cho chữ đã hiện. Label trong carousel có thể chuẩn bị từng phần lúc idle trước khi rail vào viewport; preparation giữ tween paused, entrance vẫn đợi trigger/release, cleanup hủy hàng chờ. Bản lặp trang trí không cần thêm reveal controller. Rail autoplay dùng transform của track và bàn giao về native scroll khi có input/focus, giữ phase qua resize. Refresh sau hydration được gộp trong `motion/scene/refresh-motion`; không thêm refresh toàn trang mỗi lần breakpoint đổi vì GSAP matchMedia đã thực hiện việc đó.
- `InitialIntro`, `SmoothScroll`, transition và cursor chạy một lần trong storefront provider. Lenis dùng GSAP ticker, giữ touch native, dừng trong cả intro và active/exit panel. Anchor trong panel chờ exit hoàn tất; không dùng `force` để vượt scroll lock. `SmoothScroll` giữ vị trí cuộn thực qua refresh matchMedia khi đổi reduced motion, trước khi native preference handler hoàn tất anchor còn đang chạy.
- Nội dung catalog vẫn render trên server; `ProductGridMotion` chỉ bọc server cards để reveal theo số cột CSS. Pulse nằm trong add-to-cart control, toast nằm ở cart. Journey geometry, flight và city reveal riêng của Landing ở `_components/`, không đưa vào provider.
- Journey flight lấy mốc đến từ vị trí ảnh trên path gốc; scroll landmark của máy bay dựa vào điểm neo ảnh đi qua giữa viewport. Destination reveal chạy riêng theo vị trí tên chưa bị transform đi qua 55% viewport rộng / 50% compact (65% khi compact có chiều cao dưới 480px, popup chạy nhanh hơn), không chờ playhead đã scrub của máy bay. Đo offset layout lúc refresh để popup/inertia không làm lệch trigger; refresh khôi phục trạng thái theo vị trí cuộn, cuộn ngược vẫn reverse. Tính lại kích thước flight compact khi refresh và giữ mốc cuối cùng chính xác.
- Journey desktop lấy điểm/tangent từ raw path cùng viewBox với artboard; compact nội suy đường thẳng theo chiều cao SVG đã đo. Không dùng DOM `align` của MotionPath cho các path này: breakpoint ẩn SVG trước cleanup có thể khiến matrix probes đo layout rất nặng. Chỉ cập nhật scale/kích thước khi refresh; mỗi frame dùng transform setter.
- CSS Module giữ layout và responsive. Query JS ở `lib/motion/media.ts` dùng cùng `48rem`/`64.0625rem` với CSS, không trộn breakpoint px riêng. Wave giữ contour gốc Cane; section kế tiếp sở hữu sóng phủ từ section trước. SVG frame hữu hạn làm trigger ổn định, nhóm con morph và stretch quanh mép fill, không quanh bounds rỗng hoặc toàn section. Nền Fresh tách phần đặc khỏi contour; Contact dùng contour inline ở đầu Taste. Wave dùng mốc `48rem` cho nhịp desktop/mobile, đồng thời theo dõi `64.0625rem` để khởi tạo đúng layout hiện hữu.
- Mỗi controller dùng `useGSAP`/`matchMedia`, cleanup listener, observer, RAF, timer và tween trong đúng context. `prefers-reduced-motion` trả về nội dung tĩnh đầy đủ; loop hero, wave, footer, carousel tạm dừng ngoài viewport và khi document ẩn. Touch không chạy pointer inertia/cursor.
- Panel và transition provider sống qua nhiều tương tác: chỉ giữ tween/timeline hiện tại. Callback vẫn scoped, nhưng tween ngắn hạn dùng `context.ignore()` với cleanup tường minh và khôi phục style do controller sở hữu, tránh tích lũy lịch sử trong `Context.data`. Không áp dụng cách này cho animation không có chủ sở hữu/cleanup. Bản vá cleanup GSAP (`matchMedia`, batch refresh) và điều kiện gỡ bỏ nằm trong `patches/README.md`.
- Ảnh thử, browser trace và báo cáo đối chiếu lưu trong thư mục artifact của phiên Codex, ngoài codebase; không thêm chúng vào `public` hoặc bundle runtime.

### Dữ liệu public storefront (WP02)

`services/http` sở hữu transport GET public/no-store/timeout/abort và parse lỗi;
feature catalog/shop sở hữu API, validation và query key/hook. QueryClient được
tạo theo cây ở `providers/storefront`, không dùng singleton SSR hay persist giá.
Card giữ server content và vùng giá client nhỏ; streamed island phải có server
snapshot ổn định khi query đã được island khác nạp. Giỏ chỉ persist ID/số lượng;
phép tính nguyên VND dùng `lib/money` và cart/pricing, lỗi một dòng làm cả subtotal
chưa tính được. Không dùng query availability để khóa nút thêm hoặc cắt số lượng.
Nguồn kiểm catalog là manifest xuất từ BE đã ghim revision/SHA, không chép danh sách
BE vào FE. Bộ mock chỉ nằm trong fixture/seed, không nằm trong component runtime.

### E2E lifecycle và bộ nhớ

- Test trình duyệt storefront nằm ở `tests/e2e/storefront/`, cấu hình runner ở `playwright.config.ts`. Helper tương tác và helper CDP/heap thuộc thư mục `helpers/` của test, không thêm instrumentation hoặc API debug vào app runtime.
- Lifecycle chạy trên production với desktop/mobile; phép đo bộ nhớ chạy riêng, một worker, làm nóng cache và thu gom rác trước các mốc. Đọc chuỗi số liệu và heap retainer trước khi quyết định sửa animation; phân biệt JS heap với tổng bộ nhớ tab/GPU/ảnh.
- Snapshot/trace/report mặc định ở `output/playwright/` đã ignore; khi đối chiếu trước/sau dùng `E2E_ARTIFACTS_DIR` trỏ ra thư mục artifact của phiên. Hướng dẫn và giới hạn phép đo nằm cạnh test trong `tests/e2e/storefront/README.md`.

### Cấu trúc Dashboard đã triển khai — WP06

Cây ở trên là mục tiêu minh họa. Triển khai thực tế dùng `(admin)` làm root route
group để tách document khỏi storefront; ba màn nghiệp vụ theo cane-mvp, không có
CRUD SKU hoặc trang đối soát riêng:

```text
src/app/(admin)/layout.tsx
src/app/(admin)/admin/login/page.tsx
src/app/(admin)/admin/(protected)/layout.tsx
src/app/(admin)/admin/(protected)/orders/page.tsx
src/app/(admin)/admin/(protected)/stock/page.tsx
src/app/(admin)/admin/(protected)/settings/page.tsx
src/features/admin/{auth,orders,payments,catalog,settings,operations}/
src/components/admin/{layout,ui}/
src/providers/admin/
src/services/http/admin/client.ts
src/config/admin/
src/styles/admin/globals.css
public/svg/admin/
docs/design/admin-assets.json
tests/{unit,e2e}/admin/
```

Đối soát/receipt/refund nằm trong Orders, ledger mở order drawer khi có UUID.
Theme Inter/admin globals chỉ được import ở admin root, QueryClient/CSRF/cache
không persist và không dùng singleton SSR. Nav dock dùng document navigation để
bảo vệ dirty form; switch sang storefront cũng qua root document. Runbook thiết
kế, privacy và kiểm thật tại `docs/wp06-dashboard.md`.
