<p align="right">
  <a href="https://cane.tbdinh.xyz/products"><img src="docs/asset/readme/open-store-en.svg" alt="Open the CANE store" width="130" height="30" align="left"></a>
  <a href="README.md">Tiếng Việt</a> · <strong>English</strong>
</p>

<p align="center">
  <a href="https://cane.tbdinh.xyz/"><img src="docs/asset/readme/banner.png" alt="Cane Ecommerce: desktop home, mobile home and mobile Admin" width="1000"></a>
</p>

<p align="center">
  <img src="docs/asset/readme/cane-logo.png" width="180" height="56" alt="CANE wordmark">
</p>

<h1 align="center">Cane Web Ecommerce</h1>

<p align="center">
  Shop a wide range of products, place orders and track their progress online.<br>
  Manage orders, pricing and inventory in one application.
</p>

<p align="center">
  <a href="https://cane.tbdinh.xyz/">Website</a> ·
  <a href="https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled">Design</a> ·
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-api">API &amp; Worker</a> ·
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/README.md">Docs</a> ·
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-web/actions/workflows/frontend-ci.yml">CI</a>
</p>

<p align="center">
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-web/releases/tag/v1.1.0"><img src="docs/asset/readme/version.svg" alt="Version v1.1.0"></a>
  <a href="package.json"><img src="docs/asset/readme/nextjs.svg" alt="Next.js 16.4.5"></a>
  <a href="https://github.com/dinhdev-nu/cane-ecommerce-web/actions/workflows/frontend-ci.yml"><img src="docs/asset/readme/ci.svg" alt="CI: GitHub Actions"></a>
  <a href="LICENSE"><img src="docs/asset/readme/license.svg" alt="Source code: MIT"></a>
</p>

## <img src="docs/asset/readme/sections/features.gif" width="64" height="64" align="absmiddle" alt=""> Features

| Storefront                                                               | Admin                                                                                 |
| :----------------------------------------------------------------------- | :------------------------------------------------------------------------------------ |
| **Shopping**<br>Browse products, add items to the cart and place orders. | **Orders**<br>Receive orders and update their progress.                               |
| **Fulfillment**<br>Choose delivery or pickup at the store.               | **Pricing and inventory**<br>Update prices and adjust stock.                          |
| **Order tracking**<br>Follow an order through its private link.          | **Access control**<br>Work with the Owner or Operator permissions granted by the API. |

The interface supports **desktop, tablet and mobile**.

<a id="demo-live-preview"></a>

## <img src="docs/asset/readme/sections/demo.gif" width="64" height="64" align="absmiddle" alt=""> Demo Live Preview

<table align="center" width="640">
<tr><td width="640">

https://github.com/user-attachments/assets/a7b1fd20-bef3-420c-9b25-c509e33f3421

</td></tr>
</table>

A 62-second recording of real interactions: place an order → process it in Admin → track its progress. The frontend, API and database run locally with sample data. Captions are in Vietnamese.

[Download the video (MP4)](docs/asset/readme/cane-demo.mp4).

## <img src="docs/asset/readme/sections/quick-start.gif" width="64" height="64" align="absmiddle" alt=""> Quick start

The storefront and Admin run in the same frontend application. Use the shared commands below in **PowerShell**.

### 1. Prerequisites

**Requirements:** Git · Node.js **26.13.0** · pnpm **10.10.0**.

Set up [API & Worker](https://github.com/dinhdev-nu/cane-ecommerce-api#readme), the database and the local catalog using the backend guide. The API provides pricing, inventory, ordering and Admin authentication.

### 2. Clone and configure

```powershell
git clone https://github.com/dinhdev-nu/cane-ecommerce-web.git
cd cane-ecommerce-web
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

The example configuration points to the API at `http://127.0.0.1:8080`. If your backend runs elsewhere, update `CANE_API_UPSTREAM` in `.env.local`.

The first install needs access to the registry and the Node distribution. pnpm uses the Node version pinned in the repository; preserve the lockfile and [dependency patches](patches/README.md).

### 3. Install and run

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

The frontend runs at **[localhost:3000](http://localhost:3000)**. Open the [storefront](http://localhost:3000/products) or [Admin](http://localhost:3000/admin).

> Set `PUBLIC_ORIGIN=http://localhost:3000` in the backend to match the frontend origin.

## <img src="docs/asset/readme/sections/usage.gif" width="64" height="64" align="absmiddle" alt=""> Usage

### Customers

1. Open the [product page](http://localhost:3000/products), choose products and add them to the cart.
2. Choose delivery or pickup, enter your details and place the order.
3. Keep the order's private link to track its status.

### Administrators

1. Prepare an **Owner** or **Operator** account using the [backend staff CLI guide](https://github.com/dinhdev-nu/cane-ecommerce-api/blob/main/docs/data-maintenance.md#tài-khoản-nhân-viên).
2. Open [Admin](http://localhost:3000/admin) and sign in.
3. Process orders, update prices and adjust stock within your assigned permissions.

<a id="seo-và-môi-trường"></a>

## <img src="docs/asset/readme/sections/configuration.gif" width="64" height="64" align="absmiddle" alt=""> Configuration

Local defaults are provided in [`.env.example`](.env.example). The storefront and Admin share the configuration in `.env.local`.

| Variable                    | Local value             | Purpose                                              |
| --------------------------- | ----------------------- | ---------------------------------------------------- |
| `CANE_API_UPSTREAM`         | `http://127.0.0.1:8080` | Trusted backend origin, used on the server.          |
| `NEXT_PUBLIC_SITE_URL`      | `http://localhost:3000` | Public frontend origin.                              |
| `SITE_ENV`                  | `local`                 | Environment: `local`, `preview` or `production`.     |
| `CANE_PUBLIC_SUPPORT_EMAIL` | Leave empty             | Optional public email address shown on policy pages. |

<details open>
<summary><strong>Production builds and deployment configuration</strong></summary>

**Run a production build locally**

Complete `.env.local`, then run:

```powershell
pnpm build
pnpm start
```

**Deploy to production**

- Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin and use `SITE_ENV=production`.
- Rebuild after changing these values to update metadata, robots and the sitemap.
- Changes to `CANE_API_UPSTREAM` also require a rebuild. In production, the reverse proxy forwards `/api/v1` to the backend.

</details>

<a id="contributing"></a>

## <img src="docs/asset/readme/sections/contributing.gif" width="64" height="64" align="absmiddle" alt=""> Contributing

Read the [contribution guide](CONTRIBUTING.md) before opening an issue or pull request.

1. Fork the repository, create a branch from `main` and make your changes.
2. Run the shared checks, then the storefront or Admin test suite for the area you changed.
3. Open a pull request describing the problem, the change and your validation results. Include screenshots or a video for UI changes.

<details open>
<summary><strong>Shared frontend checks</strong></summary>

These steps check code quality and the build. `pnpm test:unit` includes unit tests for both the storefront and Admin.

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
<summary><strong>Storefront tests</strong></summary>

Run storefront E2E tests on desktop and mobile:

```powershell
pnpm exec playwright install chromium
pnpm test:e2e
```

See the [E2E and memory testing guide](tests/e2e/storefront/README.md) to prepare API integration cases and memory measurements.

</details>

<details open>
<summary><strong>Admin tests</strong></summary>

Prepare **Google Chrome**, the API, database, local test data and Owner/Operator accounts using the [Admin testing guide](docs/admin.md#kiểm-local). Build the frontend with the configured API and start the production build. The frontend origin must match `PUBLIC_ORIGIN` in the backend.

In a separate PowerShell window, set the running frontend origin and private paths outside the repository. The `E2E_ADMIN_INPUTS` file contains the keys `owner`, `operator` and `password`. Replace the two example paths below with the test file and directory you prepared.

```powershell
$env:E2E_BASE_URL = "http://localhost:3101"
$env:E2E_REAL_API = "1"
$env:E2E_ADMIN_INPUTS = "D:\cane-e2e\admin-inputs.json"
$env:E2E_ARTIFACTS_DIR = "D:\cane-e2e\artifacts"
pnpm exec playwright test --project=admin-desktop --project=admin-mobile
```

Use a dedicated local test environment because Admin tests write data. Close this PowerShell session afterward so Admin variables do not affect later storefront runs. Worker cases have additional configuration in the Admin guide.

</details>

When changing SKUs, check the [backend revision and manifest](scripts/catalog/catalog-source.json). [CI](https://github.com/dinhdev-nu/cane-ecommerce-web/actions/workflows/frontend-ci.yml) automatically checks the catalog and code quality.

## <img src="docs/asset/readme/sections/documentation.gif" width="64" height="64" align="absmiddle" alt=""> Documentation

| Topic                               | Guide                                                                                                                                                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| System, architecture and operations | [Cane-MVP](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/README.md)                                                                                                                        |
| Handover and maintenance            | [Handover guide](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/tai-lieu-goc/README.md) · [Operations](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/03-operations-design.md) |
| Acceptance and release evidence     | [WP07 record](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/evidence/wp07/wp07-execution.md)                                                                                                    |
| Figma interface designs             | [Storefront](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=0-1) · [Admin](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=780-2636)                               |
| Project structure                   | [Routes, features and UI boundaries (Vietnamese)](docs/project-structure.md)                                                                                                                                  |
| Storefront and API integration      | [Storefront guide](docs/storefront.md)                                                                                                                                                                        |
| Admin and access control            | [Admin guide](docs/admin.md)                                                                                                                                                                                  |
| Design, images, fonts and animation | [Asset sources and update guide](docs/design-assets.md)                                                                                                                                                       |
| API, data and backend operations    | [API & Worker](https://github.com/dinhdev-nu/cane-ecommerce-api#readme)                                                                                                                                       |

Cane-MVP documentation requires GitHub access. Some linked guides are in Vietnamese.

## <img src="docs/asset/readme/sections/security.gif" width="64" height="64" align="absmiddle" alt=""> Security

Report vulnerabilities using the [security policy](SECURITY.md). Remove passwords, tokens and customer information from public issues, pull requests, logs and screenshots.

<a id="license-scope"></a>

## <img src="docs/asset/readme/sections/license.gif" width="64" height="64" align="absmiddle" alt=""> License

Project-owned source code and documentation are available under the [MIT license](LICENSE). This grant covers the frontend repository; the backend and system documentation repositories have their own licensing scope.

- **Fonts:** Cane Grove VN (from Mouse Memoirs), Cane Mallow VN (from Modak) and Barlow Condensed retain SIL OFL 1.1 and their bundled notices: [Mouse Memoirs](public/fonts/storefront/mouse-memoirs/OFL.txt), [Modak](public/fonts/storefront/modak/OFL.txt), [Barlow Condensed](public/fonts/storefront/barlow-condensed/OFL.txt).
- **Designs and imagery:** see the [asset sources](docs/design-assets.md), including inherited CRAV elements. These materials are excluded from MIT unless separately licensed; obtain appropriate permission or replace them before reuse or redistribution. The logo, banner, screenshots and video retain the rights of their underlying materials; MIT grants no trademark rights.
- **Dependencies and patches:** retain each dependency's license and notices, including the [GSAP patch](patches/README.md). Check the exact versions in `pnpm-lock.yaml`.
