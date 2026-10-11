# Cấu trúc tham chiếu của Cane Ecommerce

Cây dưới đây do người dùng cung cấp làm định hướng tổ chức repo. Đây là cấu trúc mục tiêu, không phải danh sách file đang tồn tại. `cane/` tương ứng root repo hiện tại, không tạo thêm thư mục `cane` bên trong repo.

Chỉ tạo phần cần cho công việc. Được thêm, sửa, tách hoặc di chuyển file/thư mục khi nhu cầu thực tế vượt cây này; cập nhật những thay đổi kiến trúc có ý nghĩa tại đây và trong `../SKILL.md`. Chi tiết phụ thuộc phiên bản Next.js phải đối chiếu `node_modules/next/dist/docs/`.

Các thư viện, test runner và luật ESLint được nhắc trong cây là định hướng khi triển khai, không khẳng định chúng đã được cài hoặc cấu hình. Không cài hay dựng scaffold chỉ để đủ cây.

```text
cane/
├── public/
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
│   │   │       │   └── use-intro.ts
│   │   │       ├── transition/
│   │   │       │   ├── page-transition.tsx
│   │   │       │   └── use-page-transition.ts
│   │   │       ├── panels/
│   │   │       │   └── use-panel-motion.ts # GSAP presentation, interrupt/exit/reduced motion
│   │   │       ├── buttons/
│   │   │       │   └── use-blob-morph.ts   # SVG CTA, MorphSVG tải khi hover/focus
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
│   │   │   │   │   ├── checkout-dialog.tsx  # Concept popup theo Figma; chưa xử lý thanh toán
│   │   │   │   │   ├── checkout-overlay.tsx
│   │   │   │   │   ├── recipient-form.tsx
│   │   │   │   │   ├── fulfillment-selector.tsx
│   │   │   │   │   ├── delivery-address-form.tsx
│   │   │   │   │   ├── payment-method-selector.tsx
│   │   │   │   │   └── order-summary.tsx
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
│   │   │   │   │   ├── order-result.tsx    # Kết quả ngay sau đặt hàng
│   │   │   │   │   ├── order-detail.tsx    # Dùng lại trong page/modal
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
│   │   │   ├── design-tokens.json          # Token semantic; nguồn sinh CSS token
│   │   │   └── theme.ts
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

- `src/styles/storefront/responsive.css` là nguồn breakpoint bố cục chung: mobile mặc định, catalog hai cột từ 768px, artboard desktop và catalog ba cột từ 1025px. Gom spacing, cỡ chữ và kích thước shell/panel tại đây; tránh thêm breakpoint riêng trong từng section.
- Các component `mobile-*` và `MobileStory` là trình bày compact cho cả phone/tablet, dùng lại asset/data của desktop. Chỉ đổi presentation đang hiển thị, không bỏ nội dung hoặc ảnh đã duyệt; giữ edge fade của Classics.
- Với Landing compact, co giãn tỷ lệ theo viewport như CRAV đến 1024px, kể cả màn hình ngang; kiểm tra thêm 800×360, 844×390, 1024×1366 và 1366×1024. Từ 1025px dùng lại artboard rộng, không suy ra layout chỉ từ tên thiết bị.
- `MobileStory` nhận spacing riêng qua biến CSS `--story-padding-top`, `--story-padding-bottom`, `--story-gutter` và cỡ tiêu đề `--story-heading-size`. Section thiết lập biến trong CSS Module của mình; không ghi đè trực tiếp padding cùng độ ưu tiên rồi phụ thuộc thứ tự CSS production. Kích thước CTA/header/menu dùng biến chung trong `responsive.css`.
- `ResponsiveArtwork` dành cho ảnh/SVG trong flow với tỷ lệ gốc; `Artwork`/`Artboard` dành cho nhóm tọa độ Figma. CSS Module của section quản lý cách xếp lại nhóm ảnh.
- Product card giữ Server Component; tương tác mở thông tin bằng chạm/bàn phím nằm trong `features/storefront/catalog/components/product-info.tsx`. State cart vẫn ở feature cart.
