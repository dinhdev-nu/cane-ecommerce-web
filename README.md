<p align="right">
  <a href="https://cane.tbdinh.xyz/products"><img src="docs/asset/readme/open-store.svg" alt="Mở cửa hàng CANE" width="130" height="30" align="left"></a>
  <strong>Tiếng Việt</strong> · <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://cane.tbdinh.xyz/"><img src="docs/asset/readme/banner.png" alt="Cane Ecommerce gồm trang chủ desktop, trang chủ mobile và Admin mobile" width="1000"></a>
</p>

<p align="center">
  <img src="docs/asset/readme/cane-logo.png" width="180" height="56" alt="Logo chữ CANE">
</p>

<h1 align="center">Cane Web Ecommerce</h1>

<p align="center">
  Mua sắm đa dạng sản phẩm, đặt hàng và theo dõi đơn trực tuyến.<br>
  Quản trị đơn hàng, giá bán và tồn kho trong cùng một hệ thống.
</p>

<p align="center">
  <a href="https://cane.tbdinh.xyz/">Website</a> ·
  <a href="https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled">Design</a> ·
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-api">API &amp; Worker</a> ·
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/README.md">Docs</a> ·
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-web/actions/workflows/frontend-ci.yml">CI</a>
</p>

<p align="center">
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-web/releases/tag/v1.1.0"><img src="docs/asset/readme/version.svg" alt="Phiên bản v1.1.0"></a>
  <a href="package.json"><img src="docs/asset/readme/nextjs.svg" alt="Next.js 16.4.5"></a>
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-web/actions/workflows/frontend-ci.yml"><img src="docs/asset/readme/ci.svg" alt="CI: GitHub Actions"></a>
  <a href="LICENSE"><img src="docs/asset/readme/license.svg" alt="Mã nguồn: MIT"></a>
</p>

## <img src="docs/asset/readme/sections/features.gif" width="64" height="64" align="absmiddle" alt=""> Tính năng chính

| Cửa hàng                                                            | Quản trị                                                              |
| :------------------------------------------------------------------ | :-------------------------------------------------------------------- |
| **Mua sắm**<br>Xem sản phẩm, thêm vào giỏ và đặt hàng.              | **Đơn hàng**<br>Tiếp nhận đơn và cập nhật tiến độ xử lý.              |
| **Nhận hàng**<br>Chọn giao hàng hoặc nhận tại cửa hàng.             | **Giá bán và tồn kho**<br>Cập nhật giá và điều chỉnh tồn kho.         |
| **Theo dõi đơn**<br>Xem trạng thái qua liên kết riêng của đơn hàng. | **Phân quyền**<br>Thao tác theo quyền Owner hoặc Operator do API cấp. |

Giao diện hỗ trợ **desktop, tablet và mobile**.

<a id="demo-live-preview"></a>

## <img src="docs/asset/readme/sections/demo.gif" width="64" height="64" align="absmiddle" alt=""> Demo Live Preview

<table align="center" width="640">
<tr><td width="640">

https://github.com/user-attachments/assets/a7b1fd20-bef3-420c-9b25-c509e33f3421

</td></tr>
</table>

Bản quay thao tác thực tế, 62 giây: mua hàng → xử lý đơn trong Admin → theo dõi tiến độ. FE, API và database chạy local với dữ liệu mẫu.

[Tải video (MP4)](docs/asset/readme/cane-demo.mp4).

## <img src="docs/asset/readme/sections/quick-start.gif" width="64" height="64" align="absmiddle" alt=""> Khởi chạy nhanh

Cửa hàng và Admin chạy trong cùng ứng dụng FE, dùng chung các lệnh dưới đây trong **PowerShell**.

### 1. Chuẩn bị

**Yêu cầu:** Git · Node.js **26.13.0** · pnpm **10.10.0**.

Chuẩn bị [API & Worker](https://github.com/dinhdev-nu/cane-ecommerce-api#readme), database và catalog local theo hướng dẫn BE. API cung cấp giá, tồn kho, đặt hàng và xác thực Admin.

### 2. Lấy source và cấu hình

```powershell
git clone https://github.com/dinhdev-nu/cane-ecommerce-web.git
cd cane-ecommerce-web
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Mẫu cấu hình dùng API tại `http://127.0.0.1:8080`. Nếu BE chạy ở địa chỉ khác, cập nhật `CANE_API_UPSTREAM` trong `.env.local`.

Lần cài đầu cần truy cập registry và bản phân phối Node. pnpm quản lý Node theo phiên bản ghim trong repo; giữ nguyên lockfile và [các bản vá dependency](patches/README.md).

### 3. Cài đặt và chạy

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

FE chạy tại **[localhost:3000](http://localhost:3000)**: mở [Cửa hàng](http://localhost:3000/products) hoặc [Admin](http://localhost:3000/admin).

> Đặt `PUBLIC_ORIGIN=http://localhost:3000` ở BE để khớp origin của FE.

## <img src="docs/asset/readme/sections/usage.gif" width="64" height="64" align="absmiddle" alt=""> Sử dụng

### Khách hàng

1. Mở [trang sản phẩm](http://localhost:3000/products), chọn sản phẩm và thêm vào giỏ.
2. Chọn giao hàng hoặc nhận tại cửa hàng, điền thông tin và đặt đơn.
3. Giữ liên kết riêng của đơn để theo dõi trạng thái.

### Người quản trị

1. Chuẩn bị tài khoản **Owner** hoặc **Operator** theo [hướng dẫn CLI nhân viên của BE](https://github.com/dinhdev-nu/cane-ecommerce-api/blob/main/docs/data-maintenance.md#tài-khoản-nhân-viên).
2. Mở [Admin](http://localhost:3000/admin) và đăng nhập.
3. Xử lý đơn, cập nhật giá và tồn kho theo quyền được cấp.

<a id="seo-và-môi-trường"></a>

## <img src="docs/asset/readme/sections/configuration.gif" width="64" height="64" align="absmiddle" alt=""> Cấu hình

Các giá trị local có sẵn trong [`.env.example`](.env.example). Cửa hàng và Admin dùng chung cấu hình trong `.env.local`.

| Biến                        | Giá trị local           | Mục đích                                         |
| --------------------------- | ----------------------- | ------------------------------------------------ |
| `CANE_API_UPSTREAM`         | `http://127.0.0.1:8080` | Origin BE tin cậy, dùng phía server.             |
| `NEXT_PUBLIC_SITE_URL`      | `http://localhost:3000` | Origin công khai của FE.                         |
| `SITE_ENV`                  | `local`                 | Môi trường `local`, `preview` hoặc `production`. |
| `CANE_PUBLIC_SUPPORT_EMAIL` | Để trống                | Email công khai trên trang chính sách, tùy chọn. |

<details open>
<summary><strong>Chạy production và cấu hình khi triển khai</strong></summary>

**Chạy bản build trên máy**

Hoàn tất `.env.local`, sau đó chạy:

```powershell
pnpm build
pnpm start
```

**Khi triển khai lên môi trường production**

- Đặt `NEXT_PUBLIC_SITE_URL` thành origin HTTPS công khai và chọn `SITE_ENV=production`.
- Build lại sau khi thay đổi các giá trị này để cập nhật metadata, robots và sitemap.
- Thay đổi `CANE_API_UPSTREAM` cũng cần build lại. Production chuyển tiếp `/api/v1` tới BE qua reverse proxy.

</details>

## <img src="docs/asset/readme/sections/contributing.gif" width="64" height="64" align="absmiddle" alt=""> Phát triển và đóng góp

Đọc [hướng dẫn đóng góp](CONTRIBUTING.md) trước khi mở Issue hoặc PR.

1. Fork repo, tạo nhánh từ `main` và thực hiện thay đổi.
2. Chạy kiểm tra chung, sau đó chạy bộ kiểm thử Cửa hàng hoặc Admin tương ứng với phần đã thay đổi.
3. Mở pull request mô tả vấn đề, cách sửa và kết quả kiểm tra. Với thay đổi giao diện, bổ sung ảnh hoặc video minh họa.

<details open>
<summary><strong>Kiểm tra chung cho toàn bộ FE</strong></summary>

Các bước dưới đây kiểm tra chất lượng source và bản build. `pnpm test:unit` bao gồm unit test của cả Cửa hàng và Admin.

```powershell
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test:unit
pnpm exec node scripts/design/check-storefront-assets.mjs
pnpm build
```

</details>

<details open>
<summary><strong>Kiểm thử Cửa hàng (Storefront)</strong></summary>

Chạy E2E Cửa hàng trên desktop và mobile:

```powershell
pnpm exec playwright install chromium
pnpm test:e2e
```

Xem [hướng dẫn E2E và kiểm tra bộ nhớ](tests/e2e/storefront/README.md) để chuẩn bị các ca tích hợp API và đo bộ nhớ.

</details>

<details open>
<summary><strong>Kiểm thử Admin</strong></summary>

Chuẩn bị **Google Chrome**, API, database, dữ liệu kiểm thử local và tài khoản Owner/Operator theo [hướng dẫn kiểm thử Admin](docs/admin.md#kiểm-local). Build FE với API đã cấu hình và chạy sẵn bản production; origin FE phải khớp `PUBLIC_ORIGIN` ở BE.

Trong một cửa sổ PowerShell riêng, đặt origin FE đang chạy và các đường dẫn riêng ngoài repo. File `E2E_ADMIN_INPUTS` chứa các khóa `owner`, `operator`, `password`; thay hai đường dẫn ví dụ dưới đây bằng file và thư mục kiểm thử đã chuẩn bị.

```powershell
$env:E2E_BASE_URL = "http://localhost:3101"
$env:E2E_REAL_API = "1"
$env:E2E_ADMIN_INPUTS = "D:\cane-e2e\admin-inputs.json"
$env:E2E_ARTIFACTS_DIR = "D:\cane-e2e\artifacts"
pnpm exec playwright test --project=admin-desktop --project=admin-mobile
```

Chạy nhóm này trên môi trường kiểm thử local riêng vì các ca Admin có ghi dữ liệu. Kết thúc phiên PowerShell sau khi kiểm tra để các biến Admin không ảnh hưởng lượt chạy Cửa hàng sau đó. Các ca worker có cấu hình riêng trong hướng dẫn Admin.

</details>

Khi thay đổi SKU, đối chiếu [revision và manifest BE](scripts/catalog/catalog-source.json). [CI](https://github.com/dinhdev-nu/cane-ecommerce-web/actions/workflows/frontend-ci.yml) tự động kiểm tra catalog và chất lượng source.

## <img src="docs/asset/readme/sections/documentation.gif" width="64" height="64" align="absmiddle" alt=""> Tài liệu

| Nội dung                         | Tài liệu                                                                                                                                                                                                        |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hệ thống, kiến trúc và vận hành  | [Cane-MVP](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/README.md)                                                                                                                          |
| Bàn giao và bảo trì              | [Hướng dẫn bàn giao](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/tai-lieu-goc/README.md) · [Vận hành](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/03-operations-design.md) |
| Nghiệm thu và bản phát hành      | [Hồ sơ WP07](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/evidence/wp07/wp07-execution.md)                                                                                                       |
| Thiết kế giao diện Figma         | [Cửa hàng](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=0-1) · [Admin](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=780-2636)                                   |
| Cấu trúc dự án                   | [Route, feature và ranh giới giao diện](docs/project-structure.md)                                                                                                                                              |
| Cửa hàng và tích hợp API         | [Hướng dẫn storefront](docs/storefront.md)                                                                                                                                                                      |
| Admin và phân quyền              | [Hướng dẫn Admin](docs/admin.md)                                                                                                                                                                                |
| Thiết kế, ảnh, font và animation | [Nguồn tài nguyên và hướng dẫn cập nhật](docs/design-assets.md)                                                                                                                                                 |
| API, dữ liệu và vận hành backend | [API & Worker](https://github.com/dinhdev-nu/cane-ecommerce-api#readme)                                                                                                                                         |

Tài liệu Cane-MVP cần quyền truy cập trên GitHub.

## <img src="docs/asset/readme/sections/security.gif" width="64" height="64" align="absmiddle" alt=""> Bảo mật

Báo cáo lỗ hổng theo [chính sách bảo mật](SECURITY.md). Loại bỏ mật khẩu, token và thông tin khách hàng khỏi Issue, PR, log và ảnh công khai.

## <img src="docs/asset/readme/sections/license.gif" width="64" height="64" align="absmiddle" alt=""> Giấy phép

Mã nguồn và tài liệu do dự án sở hữu được phát hành theo [MIT](LICENSE). Giấy phép này áp dụng cho repo FE; BE và tài liệu hệ thống có phạm vi riêng.

- **Font:** Cane Grove VN (từ Mouse Memoirs), Cane Mallow VN (từ Modak) và Barlow Condensed giữ SIL OFL 1.1 cùng các thông báo gốc: [Mouse Memoirs](public/fonts/storefront/mouse-memoirs/OFL.txt), [Modak](public/fonts/storefront/modak/OFL.txt), [Barlow Condensed](public/fonts/storefront/barlow-condensed/OFL.txt).
- **Thiết kế và hình ảnh:** xem [nguồn tài nguyên](docs/design-assets.md), gồm các thành phần kế thừa CRAV. Các tài nguyên này không thuộc phạm vi MIT trừ khi có giấy phép riêng; cần có quyền phù hợp hoặc thay thế trước khi tái sử dụng, phân phối. Logo, banner, ảnh chụp và video giữ các quyền của tài nguyên bên trong; MIT không cấp quyền thương hiệu.
- **Thư viện và phần vá:** giữ giấy phép, thông báo của từng dependency, bao gồm [phần vá GSAP](patches/README.md); đối chiếu đúng phiên bản trong `pnpm-lock.yaml`.
