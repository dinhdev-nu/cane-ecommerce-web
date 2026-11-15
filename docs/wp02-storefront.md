# WP02 storefront

Keep the existing catalog/content/artwork/tokens/motion. Product prices are small
client islands; the page still builds as static HTML without an API connection.
The shared QueryClient is created per provider tree. Shop/prices are independent,
memory-only queries, not copied into the SKU/quantity-only Zustand persistence.
Each streamed price/shop island starts with its server loading view even if another
island has filled Query, preventing a restored cart from racing card hydration.

## Run

Use the locked Node 26.13.0 and pnpm 10.10.0. Copy `.env.example` to `.env.local`.
For local/integration, set `CANE_API_UPSTREAM` to the trusted API HTTP(S) origin
before building. Only exact public `/api/v1/shop` and `/api/v1/prices` are rewritten.
No credentials or `NEXT_PUBLIC_` upstream is used; public reads omit cookies.
Production routes `/api/v1` through the deployment reverse proxy in cane-mvp/BE.
Changing a Next rewrite requires rebuilding, while changing DB shop/prices does not.

Prepare BE using its migration/grant scripts and `scripts/dev/Initialize-Wp02.ps1`.
Read BE `docs/operator-data.md` for MOCK settings/bank warning, live-data template,
import prerequisites and go-live checklist. No fixture prices ship in FE runtime.

`pnpm build` / `pnpm start` use static catalog content plus runtime API reads.
Timeout is 5 seconds per request, one automatic query retry, explicit user retry;
page/focus/remount/cart reopening refresh prices. Nine cards and cart share one key.
An in-flight fetch is deduplicated. Query cancellation aborts transport/body parsing.
There is no periodic polling or persistent server-data cache in the browser.

If a refresh fails, old Query data is not rendered as a usable price. Missing SKU,
invalid integer, line multiplication overflow or sum overflow makes the entire
subtotal unknown. All nine cards/add buttons remain usable irrespective of shop
status/availability. Estimates exclude delivery and do not reserve stock.

Cart quantity totals use a derived BigInt and become strings at the display boundary;
the badge still shows 99+ above 99. Each line remains a safe integer number, and
the persisted version-1 payload remains SKU/quantity only, with no BigInt or price.
The shop parser requires an actual manual/auto string for bankConfirmationMode;
coercible arrays and other malformed types fail through the existing query error path.

Checkout remains the existing concept dialog. Its entry invalidates shop/prices;
WP03 must await its own server quote and never trust this estimate as an order total.
No order, quote or payment POST is implemented by WP02. Contact remains a message
preview and preserves input; verified support phone/Zalo comes from public shop
in the footer shared by Landing/Products/Contact. Unconfirmed social icons retain
their appearance without linking to unrelated platform homepages.

## Catalog provenance and checks

`scripts/catalog/catalog-source.json` pins the backend repository, full revision
and SHA256 of the compiled exporter output (canonical UTF-8/LF bytes). Export it
using BE `scripts/catalog/Export-CatalogContract.ps1` after compile or package.
`pnpm check:catalog` reads the local sibling's `target/catalog-contract.json`, or
`CANE_CATALOG_MANIFEST=/absolute/path/catalog-contract.json`. Missing/wrong source
fails; there is no copied fallback list. It checks nine IDs, duplicate/missing/extra
IDs, units and the actual per-SKU cutout path/file. Names serve different editorial
roles and are reviewed without requiring marketing/snapshot names to be identical.

CI checks out FE under `frontend/` and the pinned BE under `backend/`, compiles and
exports the actual `CatalogSkus.ALL`/seed source, and checks its revision and bytes.
For a private BE repository configure read-only `CATALOG_SOURCE_TOKEN` permission
for that repository; missing access fails checkout. Both local commits must be
published before CI can retrieve this pin. No push/remote CI result is implied here.
When changing a SKU/unit, update approved content/source, export from the new BE
commit, update the pin/SHA together, and run the positive/negative comparison tests.

Checks: lint, typecheck, format, unit (including VND/API/catalog negative cases),
design asset hashes, catalog comparison, production build, Playwright desktop/mobile
and the existing memory regression. Browser fixtures live only in `tests/fixtures`;
set `E2E_REAL_API=1` to disable baseline intercepts for an actual integration run.
Raw reports/traces are ignored under `output/playwright/`. Final counts and actual
FE/BE integration evidence belong in cane-mvp's WP02 execution report. Chromium
emulation does not replace five-browser/device/staging acceptance.
