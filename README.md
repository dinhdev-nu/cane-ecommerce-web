# CANE — Storefront và Dashboard

Ứng dụng Next.js phục vụ trang sản phẩm, giỏ, checkout, xem đơn và Dashboard tại `/admin`. Giá, tồn, đơn và quyền thao tác do API quản lý. [Hợp đồng hệ thống](../cane-mvp/tai-lieu-goc/01-HOP-DONG-NGHIEP-VU.md) · [Bản FE mở bán](../cane-mvp/evidence/wp07/wp07-execution.md#wp07-go-live-20261126)

## Chạy local

Dùng pnpm **10.10.0**. Workspace ghim Node.js **26.13.0** và dùng chung lockfile cho ứng dụng và `tooling/eslint`. Chạy ở gốc repo, trong PowerShell:

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
pnpm install --frozen-lockfile
pnpm dev
```

Mở [storefront](http://localhost:3000/products) hoặc [Dashboard](http://localhost:3000/admin). Để thử luồng có dữ liệu, chạy [API và worker](../cane-api-springboot/README.md), nạp catalog local và dùng cùng origin ở hai repo. Lần cài đầu cần truy cập registry và bản phân phối Node. Các bản vá dependency nằm trong [patches](patches/README.md).

## SEO và môi trường

| Biến                               | Cách dùng                                                                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CANE_API_UPSTREAM`                | Origin nội bộ của BE. Local mặc định `http://127.0.0.1:8080`. [Cấu hình Next](next.config.ts) chuyển tiếp các route API đã khai báo. Production dùng reverse proxy và origin tin cậy cho các lệnh gọi phía server. |
| `NEXT_PUBLIC_SITE_URL`, `SITE_ENV` | Dùng `http://localhost:3000` và `local` khi phát triển. Khi phát hành, đặt origin HTTPS, chọn `production` rồi build lại để cập nhật metadata, robots và sitemap.                                                  |
| `CANE_PUBLIC_SUPPORT_EMAIL`        | Email công khai cho trang chính sách. Xem [mẫu cấu hình](.env.example).                                                                                                                                            |

## Kiểm tra

```sh
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test:unit
pnpm exec node scripts/design/check-storefront-assets.mjs
pnpm build
```

Chạy bản build bằng `pnpm start`. Để kiểm trình duyệt, cài Chromium bằng `pnpm exec playwright install chromium`, rồi chạy `pnpm test:e2e`. Chạy `pnpm test:e2e:memory` để đo bộ nhớ. Kết quả ở `output/playwright/`. [Hướng dẫn E2E](tests/e2e/storefront/README.md)

`pnpm check:catalog` dùng manifest xuất từ revision BE ghi trong [catalog-source.json](scripts/catalog/catalog-source.json). [Frontend CI](.github/workflows/frontend-ci.yml) có lệnh xuất manifest và chạy toàn bộ bộ kiểm. `pnpm typecheck` sinh lại route types khi chưa có `.next`.

## Bảo trì

- Route ở `src/app/`, nghiệp vụ ở `src/features/`, HTTP client ở `src/services/`. Xem [cấu trúc repo](.agents/skills/cane-repo-structure/references/repo-structure.md), [storefront](docs/wp02-storefront.md) và [Dashboard](docs/wp06-dashboard.md).
- Giữ manifest, tài nguyên thiết kế và giấy phép font khi sửa asset. Validator dùng các manifest trong `docs/design/`. [Nguồn và cách tái tạo](docs/storefront-design-source.md)
- Xem [kết quả tải staging](../cane-mvp/evidence/wp07/wp07-execution.md#wp07-nfr-001-staging) và [QA trình duyệt, thiết bị](../cane-mvp/evidence/wp07/wp07-browser-device-test-plan.md#wp07-browser-device-followup) khi cần đối chiếu hành vi với bản đã nghiệm thu.
