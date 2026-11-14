# WP02-01/02 — Catalog preparation and normalization

Started 14 November 2026 from `e89bb1a`, on the single WP02 branch
`wp02-catalog-storefront-cart`. Status: WP02-01/02 implementation and scoped local
checks complete, ready for the next task. Overall WP02 demo/acceptance remains
pending. The broad browser failure and its follow-up remain recorded separately;
scoped completion is not a claim that every existing browser gate is green.

## Scope

The project owner's current instruction keeps the FE project's existing UI as the
visual reference. Preserve CSS, design tokens, fonts, artwork, layout, motion and
routes. `cane-mvp` remains authoritative for business/technical contracts; its UI
mockups do not require a visual rebuild. `OUR STORY` keeps the existing `/#pure`
destination. Read the repository structure skill and installed Next.js 16.4.3
Server/Client Component guides before changing code.

`src/features/storefront/catalog/catalog.ts` owns the nine products' presentation
and Products order. It contains no prices, stock or sale flags. Existing names,
images and SOURCE/FORMAT/USE content are retained. On 14 November the owner approved
the existing English names and these sale units, replacing the initial null state:

| SKU               | unitLabel             |
| ----------------- | --------------------- |
| cane-juice-bottle | Bottle 300 ml         |
| cane-juice-cup    | Cup 500 ml (with ice) |
| cane-tea          | Pouch 100 g           |
| cane-candy        | Pouch 150 g           |
| cane-syrup        | Bottle 330 ml         |
| cane-molasses     | Jar 450 g             |
| raw-cane-sugar    | Pouch 500 g           |
| whole-cane-sugar  | Pouch 500 g           |
| cane-vinegar      | Bottle 330 ml         |

The cup label denotes the serving cup's capacity including ice, not 500 ml of pure
juice. Tea is dried cane pieces; raw sugar is granulated, whole sugar is in pieces.
Quantities count sale units, without parsing grams/ml or promising a piece count.
Descriptions follow those approved forms. The existing Product info footer pill
shows the unit instead of its two decorative labels; the cart uses the same catalog
value. No CSS, design token, artwork or motion file changes are needed. Landing's
300 ml bottle and 150 g candy already agree, so its editorial layout/copy is retained.

The backend release template and WP02 test manifest contain the same approved
names/units. Prices and other unconfirmed release values remain incomplete; this
does not permit seeding an incomplete release manifest or turning test prices into
sale data. The backend's nonblank unit_label constraint is unchanged.

Product cards remain Server Components with the existing small interactive
controls. The cart provider receives only the metadata it needs. SKU values,
`productId`, storage key `cane-storefront-cart`, version 1 and the `{lines}` payload
are unchanged, so existing saved carts need no migration.

The USD fixture, formatter and partial subtotal have been removed. Until live API
prices are connected in WP02-08/09, every card shows its existing pending-price
style; the cart shows `TOTAL: —` with an explanation, and items remain editable.
The existing checkout concept remains a UI preview. No API request, Query dependency,
order, inventory write or real checkout is added by these tasks.

The common scope, missing real data and test matrix are in
[WP02-01/02 execution](../../cane-mvp/docs/pm/wp02-01-02-execution.md).
Backend fixtures and the isolated environment runbook are in
[backend preparation](../../cane-api-springboot/docs/wp02-01-preparation.md).
Response fixtures stay outside the runtime bundle; future FE tests must not rely
on a sibling BE checkout being present in FE CI.

## Verification

Use the locked Node 26.13.0 and pnpm 10.10.0, with the existing installed lockfile.

```powershell
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test:unit
pnpm exec node scripts/design/check-storefront-assets.mjs
pnpm build
pnpm exec playwright test --project=chromium-desktop --project=chromium-mobile
```

If the default machine Node differs, select the already installed locked runtime
before running tools; do not change the lockfile or toolchain to work around it.

| Check                                       | Result                                                                                                                                       |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Baseline unit suite on Node 26.13.0         | 97 passed, 0 failed/skipped                                                                                                                  |
| Changed catalog/cart unit cases             | 10 passed, 0 failed/skipped                                                                                                                  |
| Asset integrity and references              | Passed: 46 images, 69 SVG, 3 fonts; hashes unchanged                                                                                         |
| Lint / typecheck / format                   | Passed; TypeScript rechecked after final browser test edits                                                                                  |
| Full unit suite                             | 99 passed, 0 failed/skipped                                                                                                                  |
| Production build                            | Passed using the locked pnpm build script, Next.js 16.4.3                                                                                    |
| New catalog/cart browser tests              | 4 passed: 2 desktop + 2 mobile                                                                                                               |
| Initial Chromium desktop/mobile run         | 45 passed, 1 failed; 8.1 minutes; see timing observation below                                                                               |
| Isolated recheck of the failed Journey case | 3/3 passed; 33.9 seconds; no code, threshold or retry-policy changes                                                                         |
| Broad run after approved sale units         | 45 passed, 1 failed; 8.0 minutes; the same Journey short-viewport case recurred                                                              |
| Final catalog/card/cart browser checks      | 4/4 passed in 1.1 minutes; all nine info panels actually open and show their units, all nine saved-cart lines restore those units            |
| Visual/structure review                     | Card/cart screenshots inspected at both viewports; independent static review found no actionable issues; zero CSS/token/asset/motion changes |

The broad browser failure was the existing Journey readability test at 1500 px/s
in a short desktop viewport: HÀ NỘI's measured label top was 135.41 px against the
required >144 px. The identical test passed three isolated repetitions after the
other checks finished. This shows timing variability in this run, not proof of its
cause or a fully green original suite. Its failure trace is retained; do not weaken
the assertion or alter the owner's motion to make this preparation task pass.
Recheck the full browser gate on the eventual CI revision and track recurrence in
WP02-10/11. All other existing lifecycle/navigation/Journey cases passed.

The run after sale-unit approval repeated that broad failure: SA PA label top
128.7087 px against >144 px. All four catalog cases passed in that run. Visual QA
then found that visibility alone did not prove the mobile info overlay was open.
Stronger aria-expanded/overlay-opacity checks exposed a test aiming at the first
card during its entrance (two cases failed). The final test waits for the same
opacity=1/transform=none endpoint already used by seedCart before clicking, then
checks expanded state, full overlay opacity and label bounds. All four final cases
passed; desktop/mobile cup-info and nine-line-cart attachments were inspected.
No app source, animation duration, threshold or retry policy changed for this fix.

An isolated comparison used a detached baseline e89bb1a and the current production
build, with the same unchanged Journey test/helpers/config/lockfile. The baseline
desktop Journey file passed 5/5 in 56.7 seconds, plus the three planned isolated
short-case repetitions 3/3 in 27.0 seconds. The current desktop Journey file passed
5/5 in 54.9 seconds. Neither isolated protocol reproduced the broad failure; this
does not prove it predates WP02 or establish its cause. Preserve the broad-run trace
and resolve/recheck the full-suite gate in WP02-10/11; scoped catalog completion
does not waive that gate. Baseline dependencies came from the installed locked
tree after the offline store lacked one tarball; no downloads/version changes.
The temporary detached worktree was removed after evidence preservation.

Local artifacts (ignored, not runtime assets):

- `output/playwright/wp02/results.json`, `report/`, failed-test trace/context;
- `output/playwright/wp02/screenshots/`: exported card/cart attachments for both viewports;
- `output/playwright/wp02-journey-recheck/results.json` and `report/`;
- `output/playwright/wp02-checks/unit.log`.
- `output/playwright/wp02-approved-units/`: broad results/failed Journey trace;
- `output/playwright/wp02-approved-units-catalog-final/`: intermediate aiming failures;
- `output/playwright/wp02-approved-units-catalog-settled/`: final 4/4 results and screenshots;
- `output/playwright/wp02-approved-units-checks/`: final lint/typecheck/unit/assets/format/build logs.
- `output/playwright/wp02-baseline-e89bb1a/`: detached-baseline build and browser evidence;
- `output/playwright/wp02-approved-units-journey-comparison/`: current isolated Journey results.

Direct `node next build` launches encountered a Turbopack child-process handshake
failure in this environment, including outside the sandbox. The standard locked
pnpm build completed successfully without source/config changes. No dependency,
lockfile, build flag or UI workaround was introduced.

The approval pass encountered the child-process failure both inside/outside the
sandbox. A fresh .next compiled successfully; its preserved old-build backup first
caused TypeScript to include stale generated validators, so that backup was moved
outside the FE tree. The final standard locked pnpm build passed. This does not
establish the root cause of the original Turbopack failure; no config workaround
or dependency change was needed.

New catalog checks cover the approved SKU order, existing asset files, editorial
deep-link identities, absence of commerce fields in runtime metadata, and all nine
SKUs restored from a version-1 cart. The obsolete USD-demo total test is removed
with its implementation. Existing mutation/storage/motion tests remain.

New browser coverage exercises all nine pending-price cards, repeat adds, shared
cart across routes/reload, persisted payload, decrement-to-remove, empty checkout
guard and an existing version-1 cart containing all nine SKUs plus an unknown SKU.
The latest direct source comparison also confirms SKU/name/unitLabel agreement
between this catalog, the BE release template and the WP02 test manifest. That is
a local check, not the independent cross-repo CI planned for WP02-06. Browser reports,
traces and screenshots go to ignored `output/playwright/`.

No real FE→BE integration, HTTP prices/shop, Redis cache, VND totals or full
cross-browser/staging acceptance is claimed. These tasks prepare those steps and
keep the UI usable while their data layer is implemented.
