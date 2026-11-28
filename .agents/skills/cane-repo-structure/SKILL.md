---
name: cane-repo-structure
description: "Tổ chức code trong dự án Cane Ecommerce (cane-ui-nextjs/cane-ecommerce-web) theo cấu trúc storefront, admin và features. Dùng khi thêm, sửa, refactor hoặc review code của dự án; đặt file đúng mục đích, tách trách nhiệm và mở rộng cấu trúc khi cần."
---

# Cane Repo Structure

## Cấu trúc tham chiếu và phạm vi

Đọc [cấu trúc repo tham chiếu](references/repo-structure.md) trước khi quyết định vị trí code. `cane/` trong cây là tên minh họa cho root của repo hiện tại, không phải thư mục con cần tạo.

Cây tham chiếu là định hướng kiến trúc, không phải danh sách file đang tồn tại hay yêu cầu dựng toàn bộ scaffold. Đối chiếu code và dependencies thực tế trước khi áp dụng. Skill chỉ áp dụng cho dự án Cane Ecommerce.

Ưu tiên đặt code đúng file, đúng thư mục và đúng trách nhiệm. Khi cây chưa đáp ứng nhu cầu, được tạo, thêm, sửa, di chuyển hoặc tách file/thư mục trong phạm vi công việc; không cần hỏi lại cho những điều chỉnh kiến trúc thông thường đã được người dùng cho phép.

## Quyết định vị trí code

Xác định khu vực (`storefront`, `admin` hoặc dùng chung), nghiệp vụ sở hữu code và phạm vi sử dụng. Tìm module liên quan đã có trước khi tạo module mới. Áp dụng bảng sau:

| Trách nhiệm                                                               | Vị trí ưu tiên                                                                                              |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Route, metadata, layout, loading/error/not-found và ghép màn hình         | `src/app/` theo route tương ứng                                                                             |
| Section hoặc UI chỉ thuộc một trang                                       | `src/app/<route>/_components/`                                                                              |
| Section biên tập dùng ở nhiều route của cùng khu vực                      | `src/components/<area>/sections/`; CSS Module bên cạnh                                                      |
| Shell, header/footer/sidebar của một khu vực                              | `src/components/<area>/layout/`                                                                             |
| UI có style dùng lại trong một khu vực                                    | `src/components/<area>/ui/`                                                                                 |
| Intro, transition, eyes và hook animation đi kèm                          | `src/components/storefront/motion/<purpose>/`                                                               |
| UI gắn nghiệp vụ (product card, cart drawer, checkout form, orders table) | `src/features/<area>/<feature>/components/`                                                                 |
| Hook lấy dữ liệu, mutation hoặc state của một nghiệp vụ                   | `src/features/<area>/<feature>/hooks/`                                                                      |
| Endpoint, query key, validation, type và helper của nghiệp vụ             | `api.ts`, `query-keys.ts`, `schema.ts`, `types.ts`, `utils.ts` trong feature tương ứng                      |
| State và provider của nghiệp vụ                                           | Feature sở hữu state, ví dụ `cart/store.ts`, `cart/cart-provider.tsx`, `ui-shell/store.ts`                  |
| Headless UI thực sự dùng chung, không mang style khu vực                  | `src/components/shared/`                                                                                    |
| Hook độc lập nghiệp vụ, thực sự dùng chung                                | `src/hooks/`                                                                                                |
| Ghép provider hoặc cấu hình nền tảng QueryClient                          | `src/providers/{storefront,admin,shared}/`                                                                  |
| HTTP transport, timeout, parse lỗi, cơ chế auth cho từng client           | `src/services/http/`, `storefront/` hoặc `admin/` bên trong                                                 |
| Type hợp đồng thực sự dùng chung                                          | `src/types/`                                                                                                |
| Environment, site, font và theme                                          | `src/config/` theo khu vực nếu có                                                                           |
| Alias tài nguyên và token semantic storefront                             | `src/config/storefront/`; CSS sinh ra ở `src/styles/storefront/`                                            |
| Snapshot Figma, inventory và provenance tài nguyên                        | `docs/design/`, ngoài bundle ứng dụng                                                                       |
| Script nhập/kiểm tra/sinh tài nguyên thiết kế                             | `scripts/design/` khi cần dùng                                                                              |
| Hằng số route hoặc navigation                                             | `src/constants/`                                                                                            |
| Hàm thuần dùng chung; cấu hình/toán học animation storefront              | `src/lib/`, `src/lib/motion/`                                                                               |
| CSS globals/token/theme theo khu vực                                      | `src/styles/storefront/` hoặc `src/styles/admin/`                                                           |
| Ảnh, SVG và font tĩnh                                                     | `public/images/`, `public/svg/`, `public/fonts/` theo mục đích                                              |
| Banner, logo, video, badge và GIF chỉ dùng trong README                   | `assets/readme/`, tách khỏi tài nguyên ứng dụng trong `public/`                                             |
| Ảnh thương hiệu dùng cho SEO/manifest, không nhập từ Figma                | `public/seo/`; nguồn/export ở `scripts/seo/`; favicon, icon và Apple icon theo conventions trong `src/app/` |
| Test cần thiết cho logic hoặc flow                                        | `tests/unit/<area>/`, `tests/e2e/<area>/`, `tests/fixtures/`                                                |

Type, constant hoặc helper chỉ thuộc một feature ở lại feature đó; không đưa vào thư mục dùng chung chỉ vì tên nghe tổng quát. Tạo thêm file có tên cụ thể khi `api.ts`, `types.ts` hoặc `utils.ts` đã chứa các nhóm trách nhiệm độc lập.

## Tách trách nhiệm trong file

- `page.tsx` và `layout.tsx` điều phối route, metadata, dữ liệu phía server và ghép component. Tách section, form, tương tác, tính toán nghiệp vụ và code gọi endpoint sang module sở hữu chúng. Cho phép orchestration và fetch phía server phù hợp với route; không ép mọi fetch thành client hook.
- Component chịu trách nhiệm hiển thị và tương tác của một phần UI. Hook quản lý state/effect/query của phần đó; `api.ts` gọi endpoint qua HTTP client; `schema.ts` validation; `utils.ts` chứa hàm thuần của feature.
- Không gom cả màn hình, nhiều feature, state store, HTTP request, validation và animation vào một file. Tách khi xuất hiện trách nhiệm độc lập, nhiều section đáng kể, logic khó kiểm tra riêng hoặc nhu cầu tái sử dụng, kể cả khi mới có một nơi dùng.
- Helper nhỏ hoặc handler gắn chặt với một component có thể ở cùng file. Không áp hạn mức số dòng hay tạo hook/component rỗng chỉ để tăng số file.
- Dùng tên file thể hiện mục đích, ưu tiên kebab-case như `recipient-form.tsx`, `use-checkout-quote.ts`; giữ tên file đặc biệt theo Next.js.

Ví dụ với Landing: `src/app/(storefront)/page.tsx` ghép các section; hero riêng của Landing nằm trong `_components/hero-section.tsx`; product card dùng lại thuộc `features/storefront/catalog/components/`; animation intro dùng hook/module motion. Với checkout, overlay, recipient form, quote hook, API và schema ở các file riêng trong feature checkout.

Taste the Goodness được dùng ở Landing và Products nên thuộc `components/storefront/sections/`. Section có nghiệp vụ vẫn thuộc feature; không chuyển section riêng của một trang sang shared chỉ vì muốn rút ngắn page. Data/config chỉ của một section nằm cạnh section đó; dùng cùng dữ liệu cho desktop/mobile khi nội dung giống nhau.

Motion của panel thuộc `components/storefront/motion/panels/`, pose SVG của nút thuộc `motion/buttons/`; nhịp/easing và path thuần nằm trong `lib/motion/`. `StorefrontDialog` ghép presentation với hook bàn phím/focus; `ui-shell` sở hữu panel active và các panel đang đóng, giữ scroll lock đến hết exit. Label cuộn dùng chung thuộc `ui/`, chạy bằng CSS. Với GSAP `matchMedia`, callback tạo tween sau setup phải dùng context của chính media query để cleanup và reduced motion hoạt động đúng; tránh lồng ngược context cha vào context media.

Motion nội dung dùng boundary `motion/scene/StorefrontMotion` ngay trong từng page và footer đã hydrate, nhận nội dung server qua `children`. Không SplitText toàn cây từ provider/layout trước khi route hydrate. `motion/reveal`, `waves`, `stickers`, `scroll`, `cursor` và `carousel` sở hữu cơ chế riêng; journey chỉ dùng ở Landing nên ở `_components/`. Wave dùng SVG frame hữu hạn làm trigger, morph/stretch nhóm contour bên trong và tách khỏi nền đặc; sóng nối từ section trước thuộc đầu section kế tiếp. Reveal/pulse của product card vẫn do feature catalog sở hữu, feedback do cart sở hữu. Các quy tắc Activity, breakpoint và cleanup được ghi trong phần “Motion storefront” của cấu trúc tham chiếu.

## Ranh giới storefront, admin và phần dùng chung

- Không import trực tiếp giữa `features/storefront/*` và `features/admin/*`, hoặc dùng UI có style của khu vực này trong khu vực kia. Nếu cần chia sẻ, rút hợp đồng hoặc logic trung tính xuống module dùng chung phù hợp.
- `components/shared` chỉ chứa phần headless/không style. Button, input, dialog có style thuộc `components/storefront/ui` hoặc `components/admin/ui`.
- Mỗi feature dùng HTTP client đúng khu vực; endpoint nghiệp vụ không nằm trong HTTP transport dùng chung. Module HTTP nền tảng không import ngược feature hoặc UI.
- Module dùng chung không import ngược storefront/admin. Feature không import `app/*`; route và shell ghép feature. Tránh circular dependency; phối hợp nhiều feature tại nơi điều phối hoặc tách hợp đồng thay vì nối import tùy tiện.
- CSS globals, tokens, fonts và provider của storefront/admin tách biệt. Theo kiến trúc nhiều root layout trong cây, mỗi root layout có `html`/`body` và import nền tảng đúng khu vực; không thêm root layout chung làm mất sự tách biệt khi không có nhu cầu thực tế.
- 404 không khớp URL dùng `app/global-not-found.tsx`, là document độc lập để giữ HTTP 404 với nhiều root layout. UI và motion riêng đặt trong `app/_components/`; dùng lại `StorefrontMotionProviders`, Header/Menu, reveal và ảnh footer, không kéo cart/footer vào trang lỗi. Khi rời 404, curtain được tiếp nối qua document mới bằng marker session dùng một lần, kiểm tra URL/thời hạn và có watchdog; không chạy lại intro sau curtain.
- Store cart/UI tạo bằng factory và instance trong provider theo cây tham chiếu; tránh singleton mutable state bị chia sẻ giữa request SSR. Token truy cập đơn hàng riêng giữ trong memory, không đưa vào helper storage, localStorage hoặc dữ liệu persist của cart.
- Kiểm tra phiên ở proxy/layout/guard phục vụ điều hướng và UX; các API, server action và dữ liệu admin vẫn cần kiểm tra quyền phía server. `robots`/`noindex` không thay thế authorization.

## Điều chỉnh cấu trúc khi cần

Tạo đường dẫn nhỏ nhất diễn tả đúng trách nhiệm mới. Nếu xuất hiện nghiệp vụ mới, thêm feature mới dưới khu vực phù hợp; nếu chỉ thêm thành phần của feature cũ, mở rộng feature đó. Khi cần lớp dùng chung mới, chỉ tạo sau khi có nhu cầu chia sẻ thực tế và đặt tên theo mục đích.

Không tạo sẵn mọi thư mục/file trong cây, không cài Zustand, TanStack Query, thư viện admin hay test runner chỉ vì cây nhắc đến chúng. Dùng stack hiện có; chỉ thêm dependency khi công việc thực sự cần.

`tooling/eslint/` là workspace private cho cấu hình lint và compiler API tương thích.
Ứng dụng giữ TypeScript 7 ở root cho typecheck/build; không đưa dependency tooling vào mã runtime.
Script kiểm tài nguyên dùng package Microsoft tương thích ở devDependencies để đọc compiler API.

Repo có thể còn scaffold Next.js với `src/app/layout.tsx` và `src/app/page.tsx`. Khi triển khai kiến trúc nhiều root layout, thực hiện chuyển route/layout/import liên quan đồng bộ và kiểm tra URL; không xóa root layout trước khi có layout thay thế hợp lệ. Chỉ migrate phần cần cho công việc hiện tại.

Khi có thay đổi kiến trúc chủ đích, cập nhật [cấu trúc tham chiếu](references/repo-structure.md) và quy tắc liên quan trong skill để các lần code sau theo được. Chỉ ghi thay đổi về trách nhiệm/đường dẫn có ý nghĩa, không liệt kê mọi file triển khai hoặc biến cây thành inventory. Tóm tắt ngắn lý do trong kết quả công việc.

## Kiểm tra trước khi hoàn tất

Đọc `AGENTS.md` và tài liệu đúng phiên bản ở `node_modules/next/dist/docs/` trước khi viết code Next.js. Kiểm tra các convention ảnh hưởng trực tiếp: route groups, root layouts, global error/404, metadata, proxy và Server/Client Components. Comment của cây không thay thế tài liệu framework; chỉ bật flag experimental khi tài liệu phiên bản đang cài yêu cầu và tác vụ cần.

Rà diff về vị trí file, trách nhiệm, import chéo, CSS/font/provider và ranh giới server/client. Chạy các kiểm tra phù hợp với thay đổi và scripts hiện có; nếu đổi route/root layout, xác nhận URL không trùng và các route vẫn hoạt động. Không thêm bộ test hình thức cho thay đổi chỉ gồm hướng dẫn hoặc di chuyển đơn giản.

## Dashboard thực tế — WP06

Dashboard dùng root `src/app/(admin)/layout.tsx`, các URL `/admin/login`,
`/admin/orders`, `/admin/stock`, `/admin/settings`; `/admin` redirect Đơn hàng.
`(protected)` chỉ ghép guard UX + shell; BE kiểm quyền mọi request. Không tạo
route overview/products/đối soát riêng từ cây mục tiêu minh họa.

Feature auth/orders/payments/catalog/settings/operations ở `features/admin`;
provider, transport, config, CSS và SVG admin riêng. Không import feature/style/
token storefront. Native dialog/details không cần thư viện UI mới; giữ intent
POST bất biến, readback PUT/PATCH unknown, cache/abort/epoch theo phiên. Provenance
SVG ở `docs/design/admin-assets.json`, runbook tại `docs/wp06-dashboard.md`.
