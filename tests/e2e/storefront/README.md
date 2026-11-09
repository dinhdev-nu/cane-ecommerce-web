# Storefront lifecycle and memory E2E

Tests use the actual Next production build, Chromium, real animation durations,
and isolated browser contexts. They do not connect to the user's Chrome profile.
`@playwright/test` is a development dependency; no diagnostics enter the app bundle.

```sh
pnpm exec playwright install chromium
pnpm test:e2e
pnpm test:e2e:memory
```

Both scripts build first. Playwright owns a temporary `next start` server on
`127.0.0.1:3101` and refuses to reuse an occupied port. Set `E2E_PORT` to use a
different port, or `E2E_BASE_URL` to test an already-running production build.
The reduced-motion chunk check requires that server to match the local `.next`
build. After building once, run `pnpm exec playwright test --project=chromium-memory`
to repeat measurements without rebuilding.

To verify React Strict Mode cleanup against a running `next dev`, set
`E2E_BASE_URL` to `http://localhost:3000` and run the 404 section handoff case:

```sh
pnpm exec playwright test navigation.spec.ts --grep "404 handoff" --project=chromium-desktop --project=chromium-mobile
```

Use `localhost` for this dev check so Next's dev-origin check accepts HMR.
Keep the full lifecycle/chunk and memory suites on the production build.

## Ownership

- `lifecycle.spec.ts`: intro/route activation, Back/Forward, focus and inert,
  interrupting panel exits, changing breakpoints/preferences, slow destinations,
  and the global 404 document handoff. Runs at desktop and touch/mobile sizes.
- `memory.spec.ts`: two independent scenarios in fresh contexts, with one worker
  and tracing disabled to avoid measurement interference.
- `navigation.spec.ts`: editorial sections across routes, clean URLs and history,
  Home/logo scrolling, rapid clicks, retained-page skip links, product deep links,
  and section continuation through reduced motion and the global 404.
- `helpers/storefront.ts`: real user interactions and observable ready states.
  No application hooks are exposed for the tests.
- `helpers/memory.ts`: CDP collection and JSON reports, outside runtime code.
- `helpers/heap-snapshot.ts`: V8 snapshot analysis in Node. Uses GSAP 3 property
  shapes instead of constructor names, which change in a minified bundle.

## Measurement method

Panel scenario: seed one cart item through the UI, then repeat
menu open/close -> cart -> checkout -> close. Two warmup circuits are excluded;
measure at 0, 5, 10, 15 and 20 further circuits.

Route scenario: Home -> Products -> Contact -> Home using real links. Two complete
warmup circuits load all route modules/assets and exercise Next Activity reuse;
measure at 0, 3, 6, 9 and 12 further circuits (36 measured navigations).

Each checkpoint finishes finite entrances, collects garbage twice, and records:

- live JavaScript heap, available embedder/backing-storage metrics;
- document/DOM node/event-listener counts;
- a full `.heapsnapshot` readable in Chrome DevTools;
- live GSAP tween/timeline counts and animations referenced by `Context.data`.

Continuous animation remains enabled. Data is parsed in the test process, without
retaining inspected browser objects or JSHandles. Snapshots show **live references**;
the sum of object shallow sizes is not reported as retained memory.

The test fails if it cannot recognize GSAP contexts/animations. After warmup it
allows at most 12 additional context-owned animations, 4 contexts, 8 live tweens,
2 timelines, 3 MiB heap growth,
128 KiB/circuit heap slope, 200 additional DOM nodes and 20 listeners. These are
regression budgets for this fixed workload, not universal leak thresholds. Structural
animation counts catch small but persistent leaks hidden by noisy heap byte totals.
Inspect the series and retainer paths before deciding to change animation code.

These tests do **not** measure total tab/OS memory, GPU resources or decoded image
buffers. A stable JS heap does not establish that every kind of memory is stable.
Read [Chrome's memory guidance](https://developer.chrome.com/docs/devtools/memory-problems)
for the difference between live heap and browser memory footprint.

## Artifacts and comparing revisions

Default output: ignored `output/playwright/` (`test-results`, JSON and HTML reports).
Set `E2E_ARTIFACTS_DIR` to an absolute folder outside the repository for baseline
and changed runs; set `E2E_RUN_LABEL` to identify the revision. Keep the browser,
viewport, workload and budgets unchanged when comparing.

Each memory test attaches `memory.json` and its five heap snapshots. The JSON
contains every checkpoint plus heap slope, animation/node/listener growth. Open
the snapshots in DevTools Memory, select Comparison, and inspect the expanding
context's `data` array and retained tween/timeline references.

Memory tests should run alone; parallel browser workloads add avoidable noise.
The ordinary lifecycle suite retains a trace and screenshot on failure.

The GSAP 3.15.0 dependency cleanup patch is documented in
[`patches/README.md`](../../../patches/README.md). Keep these tests when removing
the patch after an upstream upgrade.
