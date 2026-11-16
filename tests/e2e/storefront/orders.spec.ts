import type { Request } from "@playwright/test";
import { test, expect, waitForStorefront } from "./helpers/storefront";
import { guestOrder } from "../../fixtures/storefront/order-data";

test.skip(
  Boolean(process.env.E2E_REAL_API),
  "Mock component scenarios are separate from real API acceptance.",
);
test.use({ expectedApiStatuses: [404, 409, 503] });
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("private fragment reload, tabs, cancel and no persistent order token", async ({ page }) => {
  const data = guestOrder();
  let cancels = 0;
  const requests: string[] = [];
  await page.route("**/api/v1/guest/order", async (route) => {
    requests.push(route.request().url());
    expect(route.request().headers().authorization).toBe("Bearer mock.private.token");
    await route.fulfill({ json: data, headers: { "cache-control": "no-store" } });
  });
  await page.route("**/api/v1/guest/order/cancel-request", async (route) => {
    cancels++;
    expect(route.request().postDataJSON()).toEqual({ reason: "Plans changed" });
    data.order.cancelRequested = true;
    await route.fulfill({
      json: {
        orderNumber: data.order.orderNumber,
        cancelRequested: true,
        requestedAt: "2026-11-16T08:00:00Z",
      },
    });
  });
  const response = await page.goto("/orders/view#t=mock.private.token");
  expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
  await waitForStorefront(page, "/orders/view");
  const main = page.locator("main:visible");
  await expect(main.getByText("CANEABC123", { exact: true })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await main.getByRole("tab", { name: "Payment", exact: true }).click();
  await expect(page.getByRole("button", { name: /Open cart/ })).toHaveCount(0);
  await expect(
    main.getByRole("tabpanel", { name: "Payment", exact: true }).getByText(/MOCK VietinBank/),
  ).toBeVisible();
  await main.getByRole("tab", { name: "Payment", exact: true }).press("ArrowRight");
  await expect(main.getByRole("tab", { name: "Updates" })).toBeFocused();
  await expect(main.getByText("Order placed", { exact: true })).toBeVisible();
  await main.getByRole("button", { name: "Request cancel", exact: true }).click();
  await main.getByLabel("Reason (optional)").fill("Plans changed");
  await main.getByRole("button", { name: "Send cancellation request", exact: true }).click();
  await expect(main.getByText(/Cancellation requested\. CANE will review/)).toBeVisible();
  expect(cancels).toBe(1);
  await page.reload();
  await waitForStorefront(page, "/orders/view");
  await expect(main.getByText(/Cancellation requested\. CANE will review/)).toBeVisible();
  expect(new URL(page.url()).hash).toBe("#t=mock.private.token");
  expect(requests.every((url) => !url.includes("token") && !url.includes("?"))).toBe(true);
  const storage = await page.evaluate(() =>
    JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }),
  );
  expect(storage).not.toContain("mock.private.token");
  expect(storage).not.toContain("MOCK Guest");
  await expect(main).toHaveJSProperty("scrollWidth", await main.evaluate((el) => el.clientWidth));
  await page.goto("/products");
  await waitForStorefront(page, "/products");
  await expect(page.getByRole("button", { name: /Open cart/ })).toBeVisible();
});

test("invalid links share one state and network failures offer explicit retry", async ({
  page,
}) => {
  let fail = true;
  await page.route("**/api/v1/guest/order", (route) =>
    route.fulfill(
      fail
        ? { status: 503, json: { error: { code: "SERVICE_UNAVAILABLE" } } }
        : { status: 404, json: { error: { code: "ORDER_LINK_INVALID" } } },
    ),
  );
  await page.goto("/orders/view#t=mock.expired.token");
  await waitForStorefront(page, "/orders/view");
  const main = page.locator("main:visible");
  await expect(main.getByText(/We could not load your order/)).toBeVisible();
  fail = false;
  await main.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(main.getByText(/This order link is invalid/)).toBeVisible();
  await expect(main.getByRole("button", { name: "Try again" })).toHaveCount(0);
});

test("changing fragment aborts the old order session and cannot render its late response", async ({
  page,
}) => {
  const firstStarted = Promise.withResolvers<Request>();
  const releaseFirst = Promise.withResolvers<void>();
  const firstFinished = Promise.withResolvers<void>();
  await page.route("**/api/v1/guest/order", async (route) => {
    if (route.request().headers().authorization?.endsWith("first.token")) {
      firstStarted.resolve(route.request());
      await releaseFirst.promise;
      try {
        await route.fulfill({ json: guestOrder() });
      } catch {
        // The matching requestfailed assertion below requires an actual client abort.
      } finally {
        firstFinished.resolve();
      }
    } else {
      const data = guestOrder(false);
      data.order.orderNumber = "CANEXYZ789";
      await route.fulfill({ json: data });
    }
  });
  try {
    await page.goto("/orders/view#t=first.token");
    const firstRequest = await firstStarted.promise;
    const firstFailed = page.waitForEvent("requestfailed", {
      predicate: (request) => request === firstRequest,
    });
    await page.evaluate(() => {
      location.hash = "t=second.token";
    });
    await waitForStorefront(page, "/orders/view");
    const main = page.locator("main:visible");
    await expect(main.getByText("CANEXYZ789", { exact: true })).toBeVisible();
    releaseFirst.resolve();
    await firstFinished.promise;
    expect((await firstFailed).failure()?.errorText).toContain("ERR_ABORTED");
    await expect(main.getByText("CANEXYZ789", { exact: true })).toBeVisible();
    await expect(main.getByText("CANEABC123", { exact: true })).toHaveCount(0);
  } finally {
    releaseFirst.resolve();
  }
});

test("awaiting polling pauses while hidden, stops at five minutes and permits manual refresh", async ({
  page,
}) => {
  await page.clock.install();
  let reads = 0;
  await page.route("**/api/v1/guest/order", (route) => {
    reads++;
    return route.fulfill({ json: guestOrder() });
  });
  await page.goto("/orders/view#t=poll.token");
  await waitForStorefront(page, "/orders/view");
  const main = page.locator("main:visible");
  await expect(main.getByText("CANEABC123", { exact: true })).toBeVisible();
  await page.clock.fastForward(6000);
  await expect.poll(() => reads).toBeGreaterThan(1);
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const hiddenReads = reads;
  await page.clock.fastForward(30000);
  expect(reads).toBe(hiddenReads);
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.clock.fastForward(6000);
  await expect.poll(() => reads).toBeGreaterThan(hiddenReads);
  await page.clock.fastForward(300000);
  // A request started before the clock jump may still be completing.
  await expect(main.getByRole("button", { name: "Refresh order", exact: true })).toBeEnabled();
  const stoppedReads = reads;
  await page.clock.fastForward(15000);
  expect(reads).toBe(stoppedReads);
  await main.getByRole("button", { name: "Refresh order", exact: true }).click();
  await expect.poll(() => reads).toBe(stoppedReads + 1);
});
