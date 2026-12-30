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
  const response = await page.goto("/en/orders/view#t=mock.private.token");
  expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
  await waitForStorefront(page, "/en/orders/view", { overlayOpen: true });
  const detail = page.locator("#storefront-order");
  await expect(page.locator("main:visible #hero")).toBeAttached();
  await expect(detail.getByText("CANEABC123", { exact: true })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await detail.getByRole("tab", { name: "Payment", exact: true }).click();
  await expect(page.getByRole("button", { name: /Open cart/ })).toHaveCount(0);
  await expect(
    detail
      .getByRole("tabpanel", { name: "Payment", exact: true })
      .getByText(/MOCK VietinBank/)
      .filter({ visible: true }),
  ).toBeVisible();
  await detail.getByRole("tab", { name: "Payment", exact: true }).press("ArrowRight");
  await expect(detail.getByRole("tab", { name: "Updates" })).toBeFocused();
  await expect(detail.getByText("Order placed", { exact: true })).toBeVisible();
  await detail.getByRole("button", { name: "Request cancel", exact: true }).click();
  const reason = detail.getByLabel("Reason (optional)");
  await reason.focus();
  await reason.fill("Plans changed");
  for (const link of await detail.getByRole("link").all()) {
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
  }
  await page.keyboard.press("Tab");
  await expect(detail.getByRole("button", { name: "Refresh order" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(detail.getByRole("button", { name: "Keep order", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  const send = detail.getByRole("button", { name: "Send cancellation request", exact: true });
  await expect(send).toBeFocused();
  await send.press("Enter");
  await expect(detail.getByText(/Cancellation requested\. CANE will review/)).toBeVisible();
  expect(cancels).toBe(1);
  await page.reload();
  await waitForStorefront(page, "/en/orders/view", { overlayOpen: true });
  await expect(detail.getByText(/Cancellation requested\. CANE will review/)).toBeVisible();
  expect(new URL(page.url()).hash).toBe("#t=mock.private.token");
  expect(requests.every((url) => !url.includes("token") && !url.includes("?"))).toBe(true);
  const storage = await page.evaluate(() =>
    JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }),
  );
  expect(storage).not.toContain("mock.private.token");
  expect(storage).not.toContain("MOCK Guest");
  await expect(detail).toHaveJSProperty(
    "scrollWidth",
    await detail.evaluate((el) => el.clientWidth),
  );
  await detail.getByRole("button", { name: "Close order", exact: true }).click();
  await waitForStorefront(page, "/en");
  expect(new URL(page.url()).hash).toBe("");
  await expect(detail).not.toHaveAttribute("open", "");
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  await expect(page.getByRole("button", { name: /Open cart/ })).toBeVisible();
});

test("Vietnamese order tabs keep their position and report copy errors by the selected value", async ({
  page,
}) => {
  const data = guestOrder();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(value: string) {
          if (value !== "0338825982") throw new Error("Copy blocked");
        },
      },
    });
  });
  await page.route("**/api/v1/guest/order", (route) => route.fulfill({ json: data }));
  await page.goto("/orders/view#t=mock.private.token");
  await waitForStorefront(page, "/orders/view", { overlayOpen: true });
  const detail = page.locator("#storefront-order");
  const tab = detail.getByRole("tab", { name: "Thanh toán" });
  await expect(tab).toBeVisible();
  const before = await tab.boundingBox();
  await tab.click();
  const bank = detail.getByRole("tabpanel", { name: "Thanh toán" });
  const qr = bank.getByRole("img", { name: "Mã QR chuyển khoản cho đơn CANEABC123" });
  await expect(qr).toBeVisible();
  const amount = bank.getByText("Số tiền cần chuyển");
  const position = await amount.boundingBox();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    bank.getByRole("link", { name: "Tải mã QR" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("CANEABC123-QR.png");
  await download.delete();
  await bank.getByRole("button", { name: "Xem số tài khoản" }).press("Enter");
  await expect(qr).not.toBeVisible();
  await expect(bank.getByRole("button", { name: "Xem mã QR" })).toBeFocused();
  expect(await amount.boundingBox()).toEqual(position);
  await bank.getByRole("button", { name: "Sao chép số tài khoản" }).click();
  await expect(bank.getByText("Đã sao chép.")).toBeVisible();
  await bank.getByRole("button", { name: "Sao chép nội dung chuyển khoản" }).click();
  await expect(bank.getByRole("status").filter({ hasText: "mã đơn" })).toBeVisible();
  await expect(bank.getByText("Đã sao chép.")).toHaveCount(0);
  await bank.getByRole("button", { name: "Sao chép số tài khoản" }).click();
  await expect(bank.getByText("Đã sao chép.")).toBeVisible();
  await expect(bank.getByRole("status")).toHaveCount(1);
  expect(await tab.boundingBox()).toEqual(before);
  await expect(
    bank.getByText("CANEABC123", { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await bank.getByRole("button", { name: "Xem mã QR" }).click();
  await expect(qr).toBeVisible();
  await expect(bank.getByRole("status")).toHaveCount(0);
});

test("bank details survive an unsupported code and disappear once payment is confirmed", async ({
  page,
}) => {
  const data = guestOrder();
  data.bankInstructions!.bankCode = "UNKNOWN";
  await page.route("**/api/v1/guest/order", (route) => route.fulfill({ json: data }));
  await page.goto("/orders/view#t=mock.private.token");
  await waitForStorefront(page, "/orders/view", { overlayOpen: true });
  const detail = page.locator("#storefront-order");
  await detail.getByRole("tab", { name: "Thanh toán" }).click();
  const bank = detail.getByRole("tabpanel", { name: "Thanh toán" });
  await expect(bank.getByText(/Chưa có mã QR/)).toBeVisible();
  await expect(bank.getByRole("button", { name: "Sao chép số tài khoản" })).toBeVisible();
  await expect(bank.getByRole("link", { name: "Tải mã QR" })).toHaveCount(0);

  data.bankInstructions!.bankCode = "VietinBank";
  const refresh = detail.getByRole("button", { name: "Tải lại", exact: true });
  await refresh.click();
  const qr = bank.getByRole("img", { name: /Mã QR chuyển khoản/ });
  await expect(qr).toBeVisible();
  const src = await qr.getAttribute("src");
  await refresh.click();
  await expect(refresh).toBeEnabled();
  await expect(qr).toHaveAttribute("src", src!);

  data.order.status = "confirmed";
  data.order.paymentStatus = "paid";
  data.order.paymentReminderAt = null;
  data.bankInstructions = null;
  await refresh.click();
  await expect(detail.getByText("Đã thanh toán", { exact: true })).toBeVisible();
  await expect(qr).toHaveCount(0);
  await expect(bank.getByRole("link", { name: "Tải mã QR" })).toHaveCount(0);
  await expect(bank.getByRole("button", { name: "Xem số tài khoản" })).toHaveCount(0);
});

test("rapid tab changes keep focus and reduced motion cancels the active transition", async ({
  page,
}) => {
  await page.route("**/api/v1/guest/order", (route) => route.fulfill({ json: guestOrder() }));
  await page.goto("/en/orders/view#t=mock.private.token");
  const dialog = page.locator("#storefront-order");
  const tabs = dialog.getByRole("tab");
  await expect(tabs.first()).toBeVisible();
  const initial = await tabs.first().boundingBox();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await tabs.first().focus();
  const moving = await dialog.evaluate(async (root) => {
    const next = () => new Promise(requestAnimationFrame);
    for (const index of [1, 0, 1, 2]) {
      root.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index].click();
      await next();
    }
    return root.querySelector('[role="tabpanel"]:not([hidden])')!.getAnimations().length;
  });
  expect(moving).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(dialog.getByRole("tabpanel", { name: "Updates" })).toBeVisible();
  await expect
    .poll(() => dialog.evaluate((el) => el.getAnimations({ subtree: true }).length))
    .toBe(0);
  await tabs.last().press("ArrowLeft");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(dialog.getByRole("tabpanel", { name: "Payment" })).toBeVisible();
  expect(await tabs.first().boundingBox()).toEqual(initial);
  expect(await dialog.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("long order content and cancellation feedback stay usable on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const data = guestOrder(false);
  data.order.items = Array.from({ length: 9 }, (_, i) => ({
    ...data.order.items[0],
    name: "TênSảnPhẩm".repeat(10) + i,
  }));
  data.order.totals = { subtotalVnd: 108000, shippingFeeVnd: 15000, totalVnd: 123000 };
  data.order.addressSummary = "ĐịaChỉ".repeat(30);
  data.support = null;
  await page.route("**/api/v1/guest/order", (route) => route.fulfill({ json: data }));
  await page.route("**/api/v1/guest/order/cancel-request", (route) =>
    route.fulfill({ status: 409, json: { error: { code: "STATE_CONFLICT" } } }),
  );
  await page.goto("/orders/view#t=mock.narrow.token");
  await waitForStorefront(page, "/orders/view", { overlayOpen: true });
  const detail = page.locator("#storefront-order");
  const viewport = detail.locator(":scope>div").first();
  await expect(detail.getByRole("listitem")).toHaveCount(9);
  await expect(detail.getByText("Chưa có thông tin liên hệ.")).toBeVisible();
  expect(await viewport.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
  await detail.getByRole("button", { name: "Yêu cầu hủy đơn" }).click();
  const reason = detail.getByLabel("Lý do (không bắt buộc)");
  const draft = "Lý do dài ".repeat(100);
  await reason.fill(draft);
  await detail.getByRole("button", { name: "Gửi yêu cầu hủy" }).click();
  await expect(detail.getByRole("alert")).toContainText("Đơn đã thay đổi");
  await expect(reason).toHaveValue(draft);
  await detail.getByRole("button", { name: "Tải lại" }).click();
  await expect(detail.getByRole("alert")).toHaveCount(0);
  await expect(reason).toHaveValue(draft);
  expect(await viewport.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
});

test("invalid links share one state and network failures offer explicit retry", async ({
  page,
}) => {
  let fail = true;
  let reads = 0;
  await page.route("**/api/v1/guest/order", (route) => {
    reads++;
    return route.fulfill(
      fail
        ? { status: 503, json: { error: { code: "SERVICE_UNAVAILABLE" } } }
        : { status: 404, json: { error: { code: "ORDER_LINK_INVALID" } } },
    );
  });
  await page.goto("/en/orders/view#t=mock.expired.token");
  await waitForStorefront(page, "/en/orders/view", { overlayOpen: true });
  const detail = page.locator("#storefront-order");
  await expect(detail.getByText(/We could not load your order/)).toBeVisible();
  fail = false;
  await detail.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(detail.getByText(/This order link is invalid/)).toBeVisible();
  await expect(detail.getByRole("button", { name: "Try again" })).toHaveCount(0);
  const completedReads = reads;
  await page.goto("/en/orders/view");
  await waitForStorefront(page, "/en/orders/view", { overlayOpen: true });
  await expect(detail.getByText(/This order link is invalid/)).toBeVisible();
  expect(reads).toBe(completedReads);
  await page.keyboard.press("Escape");
  await waitForStorefront(page, "/en");
  await expect(detail).not.toHaveAttribute("open", "");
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
    await page.goto("/en/orders/view#t=first.token");
    const firstRequest = await firstStarted.promise;
    const firstFailed = page.waitForEvent("requestfailed", {
      predicate: (request) => request === firstRequest,
    });
    await page.evaluate(() => {
      location.hash = "t=second.token";
    });
    await waitForStorefront(page, "/en/orders/view", { overlayOpen: true });
    const detail = page.locator("#storefront-order");
    await expect(detail.getByText("CANEXYZ789", { exact: true })).toBeVisible();
    releaseFirst.resolve();
    await firstFinished.promise;
    expect((await firstFailed).failure()?.errorText).toContain("ERR_ABORTED");
    await expect(detail.getByText("CANEXYZ789", { exact: true })).toBeVisible();
    await expect(detail.getByText("CANEABC123", { exact: true })).toHaveCount(0);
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
  await page.goto("/en/orders/view#t=poll.token");
  await waitForStorefront(page, "/en/orders/view", { overlayOpen: true });
  const detail = page.locator("#storefront-order");
  await expect(detail.getByText("CANEABC123", { exact: true })).toBeVisible();
  const refresh = detail.getByRole("button", { name: "Refresh order", exact: true });
  async function advanceToPoll(milliseconds: number) {
    const response = page.waitForResponse(
      (response) => new URL(response.url()).pathname === "/api/v1/guest/order",
    );
    await page.clock.fastForward(milliseconds);
    // Settle the fetch before another clock jump can trigger its transport timeout.
    expect(await (await response).finished()).toBeNull();
    await expect(refresh).toBeEnabled();
  }
  await advanceToPoll(6000);
  expect(reads).toBeGreaterThan(1);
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
  await advanceToPoll(6000);
  expect(reads).toBeGreaterThan(hiddenReads);
  await advanceToPoll(300000);
  const stoppedReads = reads;
  await page.clock.fastForward(15000);
  expect(reads).toBe(stoppedReads);
  await refresh.click();
  await expect.poll(() => reads).toBe(stoppedReads + 1);
});

test("direct order link runs the storefront intro before opening the modal over Home", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  let reads = 0;
  await page.route("**/api/v1/guest/order", (route) => {
    reads++;
    return route.fulfill({ json: guestOrder() });
  });
  await page.goto("/en/orders/view#t=intro.token", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-initial-intro", "pending");
  await expect(page.locator('[data-initial-intro-ready="true"]')).toBeVisible();
  const dialog = page.locator("#storefront-order");
  await expect(dialog).not.toHaveAttribute("open", "");
  expect(reads).toBe(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-initial-intro", "pending");
  const backdrop = page.locator('main[data-page-path="/en/orders/view"]');
  await expect
    .poll(() => backdrop.locator("#hero [data-entrance-active]").count())
    .toBeGreaterThan(0);
  await expect(dialog).not.toHaveAttribute("open", "");
  expect(reads).toBe(0);
  await waitForStorefront(page, "/en/orders/view", { overlayOpen: true });
  await expect(page.locator("main:visible #hero")).toBeAttached();
  await expect(dialog.getByText("CANEABC123", { exact: true })).toBeVisible();
  const backgroundNode = await backdrop.elementHandle();
  const height = (await dialog.boundingBox())!.height;
  const homeRequests: string[] = [];
  const recordHomeRequest = (request: Request) => {
    if (new URL(request.url()).pathname === "/en") homeRequests.push(request.url());
  };
  page.on("request", recordHomeRequest);
  await dialog.getByRole("button", { name: "Close order", exact: true }).click();
  const exiting = await dialog.evaluate((element) => ({
    open: (element as HTMLDialogElement).open,
    state: (element as HTMLElement).dataset.state,
    text: element.textContent,
    height: element.getBoundingClientRect().height,
  }));
  expect(exiting.open).toBe(true);
  expect(exiting.state).toBe("closed");
  expect(exiting.text).toContain("CANEABC123");
  expect(exiting.text).not.toContain("Loading your order");
  expect(exiting.height).toBeGreaterThan(height * 0.75);
  await waitForStorefront(page, "/en");
  expect(new URL(page.url()).hash).toBe("");
  expect(
    await backgroundNode!.evaluate(
      (element) =>
        element.isConnected && document.querySelector('main[data-page-path="/en"]') === element,
    ),
  ).toBe(true);
  expect(homeRequests).toEqual([]);
  page.off("request", recordHomeRequest);
  await page.locator("header").getByRole("link", { name: "PRODUCTS", exact: true }).click();
  await waitForStorefront(page, "/en/products");
});
