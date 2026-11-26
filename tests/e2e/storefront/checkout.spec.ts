import type { Locator, Page } from "@playwright/test";
import {
  test,
  expect,
  openPanel,
  waitForPanelsClosed,
  waitForStorefront,
} from "./helpers/storefront";
import {
  checkoutShop,
  checkoutQuote,
  checkoutResult,
} from "../../fixtures/storefront/checkout-data";
import type { OrderRequest, QuoteInput } from "../../../src/features/storefront/checkout/types";
import { guestOrder } from "../../fixtures/storefront/order-data";

test.skip(
  Boolean(process.env.E2E_REAL_API),
  "Mock checkout cases run separately from real API acceptance.",
);
test.use({ expectedApiStatuses: [409, 422, 503] });
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/v1/shop", (route) => route.fulfill({ json: checkoutShop }));
  await page.addInitScript(() =>
    localStorage.setItem(
      "cane-storefront-cart",
      JSON.stringify({
        version: 1,
        state: { lines: [{ productId: "cane-juice-bottle", quantity: 1 }] },
      }),
    ),
  );
  await page.route("**/api/v1/checkout/quote", (route) =>
    route.fulfill({ json: checkoutQuote(route.request().postDataJSON()) }),
  );
});

async function details(page: Page, pickup = false, pathname = "/products", backgroundScroll = 0) {
  await page.goto(pathname);
  await waitForStorefront(page, pathname);
  if (backgroundScroll) await page.evaluate((y) => window.scrollTo(0, y), backgroundScroll);
  const cart = await openPanel(page, "cart");
  await cart.getByRole("button", { name: "CHECKOUT", exact: true }).click();
  const dialog = page.locator("#storefront-checkout");
  await expect(dialog).toHaveAttribute("open", "");
  const pickupButton = dialog.getByRole("button", { name: "Pick up", exact: true });
  if (pickup) await pickupButton.click();
  await pickupButton.focus();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("link", { name: /chính sách dữ liệu cá nhân/ })).toBeFocused();
  await page.keyboard.press("Tab");
  const name = dialog.getByLabel("FULL NAME", { exact: true });
  await expect(name).toBeFocused();
  await name.fill("Guest Test");
  await dialog.getByLabel("PHONE NUMBER", { exact: true }).fill("0338 825 982");
  await dialog.getByLabel("EMAIL FOR ORDER UPDATES", { exact: true }).fill("guest@example.invalid");
  if (!pickup) {
    await dialog.getByLabel("WARD", { exact: true }).selectOption("19885");
    await dialog.getByLabel("STREET AND HOUSE NUMBER", { exact: true }).fill("MOCK house 12");
  }
  const review = dialog.getByRole("button", { name: "REVIEW ORDER", exact: true });
  await expect(review).toBeEnabled();
  await dialog.getByLabel("NOTE (OPTIONAL)", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(review).toBeFocused();
  await review.press("Enter");
  return dialog;
}

async function expectVerticalGap(above: Locator, below: Locator, pixels: number) {
  await expect
    .poll(async () => {
      const [top, bottom] = await Promise.all([above.boundingBox(), below.boundingBox()]);
      return top && bottom ? Math.round((bottom.y - top.y - top.height) * 10) / 10 : null;
    })
    .toBe(pixels);
}

test("store status keeps its spacing and only reports delivery as unavailable when confirmed", async ({
  page,
}) => {
  const releaseShop = Promise.withResolvers<void>();
  let recovered = false;
  await page.route("**/api/v1/shop", async (route) => {
    await releaseShop.promise;
    return route.fulfill(
      recovered ? { json: { ...checkoutShop, deliveryEnabled: false } } : { status: 503, json: {} },
    );
  });

  try {
    await page.goto("/products");
    await waitForStorefront(page, "/products");
    const cart = await openPanel(page, "cart");
    await cart.getByRole("button", { name: "CHECKOUT", exact: true }).click();
    const checkout = page.locator("#storefront-checkout");
    const delivery = checkout.getByRole("button", { name: "Delivery", exact: true });
    const pickup = checkout.getByRole("button", { name: "Pick up", exact: true });
    const loading = checkout.getByText("Loading store information…", { exact: true });
    const unavailable = checkout.getByText(/Delivery is currently unavailable/);
    await expect(loading).toBeVisible();
    await expect(unavailable).toHaveCount(0);
    await expectVerticalGap(loading, delivery, 13.6);

    releaseShop.resolve();
    const error = checkout.getByText(
      "Store information is unavailable. Your details and cart are kept.",
      { exact: true },
    );
    const retry = checkout.getByRole("button", { name: "Retry store information", exact: true });
    await expect(error).toBeVisible();
    await expect(unavailable).toHaveCount(0);
    await expectVerticalGap(error, retry, 8);
    await expectVerticalGap(retry, delivery, 13.6);

    recovered = true;
    await retry.click();
    await expect(error).toHaveCount(0);
    await expect(unavailable).toBeVisible();
    await expect(delivery).toBeDisabled();
    await expect(pickup).toBeEnabled();
    await pickup.click();
    await expect(unavailable).toHaveCount(0);
  } finally {
    releaseShop.resolve();
  }
});

test("quote retry groups its message and recovers the quote", async ({ page }) => {
  let recovered = false;
  await page.route("**/api/v1/checkout/quote", (route) =>
    route.fulfill(
      recovered
        ? { json: checkoutQuote(route.request().postDataJSON()) }
        : { status: 503, json: {} },
    ),
  );

  const checkout = await details(page);
  const error = checkout.getByText("Could not check your order. Your cart and details are kept.", {
    exact: true,
  });
  const retry = checkout.getByRole("button", { name: "Retry quote", exact: true });
  const paymentHelp = checkout.getByText("Pay in cash when your order arrives.", { exact: true });
  const place = checkout.getByRole("button", { name: /^PLACE ORDER/ });
  await expect(error).toBeVisible();
  await expect(place).toBeDisabled();
  await expectVerticalGap(error, retry, 8);
  await expectVerticalGap(retry, paymentHelp, 13.6);

  recovered = true;
  await retry.click();
  await expect(error).toHaveCount(0);
  await expect(place).toBeEnabled();
});

test("panel scroll hints show their fade before scrolling, even with keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 360 });
  await page.goto("/products");
  await waitForStorefront(page, "/products");

  async function expectVisibleHint(dialog: Locator) {
    const label = dialog.getByText("SCROLL FOR MORE", { exact: true });
    await expect(label).toBeVisible();
    await expect
      .poll(() =>
        label.evaluate((element) => {
          const fade = getComputedStyle(element.parentElement!, "::before");
          return fade.display !== "none" && fade.backgroundImage.startsWith("linear-gradient(");
        }),
      )
      .toBe(true);
  }

  await page.getByRole("button", { name: "MENU", exact: true }).press("Enter");
  const menu = page.locator("#storefront-menu");
  await expect(menu.getByRole("link", { name: "HOME", exact: true })).toBeFocused();
  await expect(menu.locator(":focus-visible")).toHaveCount(1);
  await expectVisibleHint(menu);
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);

  const cart = await openPanel(page, "cart");
  await cart.getByRole("button", { name: "CHECKOUT", exact: true }).press("Enter");
  const checkout = page.locator("#storefront-checkout");
  await expect(checkout.getByRole("button", { name: "Close checkout" })).toBeFocused();
  await expectVisibleHint(checkout);
  const viewport = checkout.locator(":scope > div").first();
  await viewport.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await expect(checkout.getByText("SCROLL FOR MORE", { exact: true })).toBeHidden();
  await viewport.evaluate((element) => element.scrollTo(0, 0));
  await expectVisibleHint(checkout);

  await page.route("**/api/v1/guest/order", (route) => route.fulfill({ json: guestOrder() }));
  await page.goto("/orders/view#t=mock.private.token");
  await waitForStorefront(page, "/orders/view", { overlayOpen: true });
  const order = page.locator("#storefront-order");
  await expect(order.getByText("CANEABC123", { exact: true })).toBeVisible();
  await expectVisibleHint(order);
});

for (const fulfillment of ["delivery", "pickup"] as const)
  for (const payment of ["cod", "bank_transfer"] as const) {
    test(`${fulfillment} + ${payment}: authoritative result, private link and cart consumption`, async ({
      page,
    }, info) => {
      const writes: { body: OrderRequest; key: string | undefined }[] = [];
      await page.route("**/api/v1/orders", (route) => {
        const body = route.request().postDataJSON() as OrderRequest;
        writes.push({ body, key: route.request().headers()["idempotency-key"] });
        return route.fulfill({
          status: 201,
          json: checkoutResult(body, new URL(route.request().url()).origin),
        });
      });
      const pathname =
        fulfillment === "delivery" ? "/products" : payment === "cod" ? "/contact" : "/";
      const dialog = await details(page, fulfillment === "pickup", pathname, 400);
      const backgroundScroll = await page.evaluate(() => scrollY);
      if (payment === "bank_transfer")
        await dialog.getByRole("button", { name: "Bank transfer", exact: true }).click();
      const submit = dialog.getByRole("button", { name: /^PLACE ORDER/ });
      await expect(submit).toBeEnabled();
      await submit.dblclick();
      await expect(dialog.getByRole("heading", { name: "THANK YOU!" })).toBeVisible();
      expect(writes).toHaveLength(1);
      expect(writes[0].key).toMatch(/^[a-f0-9-]{36}$/);
      expect(writes[0].body.address).toEqual(
        fulfillment === "pickup" ? null : { wardCode: "19885", line1: "MOCK house 12" },
      );
      expect(writes[0].body.expectedTotalVnd).toBe(fulfillment === "pickup" ? 12000 : 27000);
      await expect(dialog.getByText("Unpaid", { exact: true })).toBeVisible();
      await expect(dialog.getByRole("link", { name: "VIEW ORDER", exact: true })).toHaveAttribute(
        "href",
        "/orders/view#t=mock.private.token",
      );
      if (payment === "bank_transfer") {
        await expect(dialog.getByText("MOCK VietinBank", { exact: true })).toBeVisible();
        await expect(dialog.getByText(/not automatically cancelled/)).toBeVisible();
      } else await expect(dialog.getByText("Confirmed", { exact: true })).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem("cane-storefront-cart"))).toBe(
        '{"state":{"lines":[]},"version":1}',
      );
      expect(
        await page.evaluate(() =>
          JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }),
        ),
      ).not.toMatch(/guest@example|Guest Test|MOCK house|mock.private.token/);
      const bounds = await dialog.boundingBox();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
      if (payment === "bank_transfer")
        await info.attach(`checkout-${fulfillment}`, {
          body: await dialog.screenshot(),
          contentType: "image/png",
        });
      await page.route("**/api/v1/guest/order", (route) => {
        const view = guestOrder(payment === "bank_transfer");
        view.order.fulfillmentMethod = fulfillment;
        view.order.totals.shippingFeeVnd = fulfillment === "pickup" ? 0 : 15000;
        view.order.totals.totalVnd = fulfillment === "pickup" ? 12000 : 27000;
        if (view.bankInstructions) view.bankInstructions.amountVnd = view.order.totals.totalVnd;
        return route.fulfill({ json: view });
      });
      await dialog.getByRole("link", { name: "VIEW ORDER", exact: true }).click();
      const detail = page.locator("#storefront-order");
      await expect(detail.getByText("CANEABC123", { exact: true })).toBeVisible();
      expect(new URL(page.url()).pathname).toBe(pathname);
      expect(await page.evaluate(() => scrollY)).toBe(backgroundScroll);
      await expect(page.locator("main:visible")).toHaveAttribute("data-page-path", pathname);
      await expect(page.locator("html")).not.toHaveAttribute("data-initial-intro", "pending");
      await expect(dialog).not.toHaveAttribute("open", "");
      await detail.getByRole("button", { name: "Close order", exact: true }).click();
      await expect(detail).not.toHaveAttribute("open", "");
      await expect
        .poll(() => page.locator("main:visible").evaluate((el) => (el as HTMLElement).inert))
        .toBe(false);
      expect(new URL(page.url()).pathname).toBe(pathname);
      expect(await page.evaluate(() => scrollY)).toBe(backgroundScroll);
    });
  }

test("QUOTE_CHANGED needs explicit confirmation and reuses the original idempotency key", async ({
  page,
}) => {
  const writes: { body: OrderRequest; key: string | undefined }[] = [];
  await page.route("**/api/v1/orders", (route) => {
    const body = route.request().postDataJSON() as OrderRequest;
    writes.push({ body, key: route.request().headers()["idempotency-key"] });
    if (writes.length === 1)
      return route.fulfill({
        status: 409,
        json: {
          error: {
            code: "QUOTE_CHANGED",
            message: "Changed",
            fieldErrors: {},
            itemErrors: [],
            quote: checkoutQuote(body, 14000),
          },
        },
      });
    const result = checkoutResult(body, new URL(route.request().url()).origin);
    result.order.subtotalVnd = 14000;
    result.order.totalVnd = 29000;
    return route.fulfill({ status: 201, json: result });
  });
  const dialog = await details(page);
  await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
  await expect(dialog.getByRole("button", { name: /^CONFIRM NEW TOTAL.*29.000đ/ })).toBeEnabled();
  expect(writes).toHaveLength(1);
  await dialog.getByRole("button", { name: /^CONFIRM NEW TOTAL/ }).click();
  await expect(dialog.getByRole("heading", { name: "THANK YOU!" })).toBeVisible();
  expect(writes).toHaveLength(2);
  expect(writes[1].key).toBe(writes[0].key);
  expect(writes.map((write) => write.body.expectedTotalVnd)).toEqual([27000, 29000]);
});

test("ambiguous 503 locks edits, respects Retry-After and retries exactly the same body/key", async ({
  page,
}) => {
  const writes: { raw: string | null; key: string | undefined }[] = [];
  await page.route("**/api/v1/orders", (route) => {
    writes.push({
      raw: route.request().postData(),
      key: route.request().headers()["idempotency-key"],
    });
    if (writes.length === 1)
      return route.fulfill({
        status: 503,
        headers: { "retry-after": "2", "x-request-id": "mock-request" },
        json: {
          error: {
            code: "TEMPORARY_UNAVAILABLE",
            message: "Unknown",
            fieldErrors: {},
            itemErrors: [],
          },
        },
      });
    return route.fulfill({
      status: 200,
      json: checkoutResult(route.request().postDataJSON(), new URL(route.request().url()).origin),
    });
  });
  const dialog = await details(page, true);
  await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
  await expect(dialog.getByRole("button", { name: /^WAIT/ })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "‹ Details", exact: true })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "Edit cart", exact: true })).toBeDisabled();
  await expect(dialog.getByText(/mock-request/)).toBeVisible();
  await dialog.getByRole("button", { name: "RETRY SAME REQUEST", exact: true }).click();
  await expect(dialog.getByRole("heading", { name: "THANK YOU!" })).toBeVisible();
  expect(writes).toHaveLength(2);
  expect(writes[1]).toEqual(writes[0]);
});

test("a stale quote cannot replace the current address quote; unsupported delivery remains unknown", async ({
  page,
}) => {
  let releaseOld: (() => void) | undefined;
  let oldReceived: (() => void) | undefined;
  const received = new Promise<void>((resolve) => {
    oldReceived = resolve;
  });
  const old = new Promise<void>((resolve) => {
    releaseOld = resolve;
  });
  await page.route("**/api/v1/checkout/quote", async (route) => {
    const input = route.request().postDataJSON() as QuoteInput;
    if (input.address?.line1 === "MOCK house 12") {
      oldReceived!();
      await old;
      return route.fulfill({ json: checkoutQuote(input, 99000) });
    }
    return route.fulfill({
      json: {
        ...checkoutQuote(input),
        canSubmit: false,
        fieldErrors: { "address.wardCode": "Delivery is unsupported." },
        shippingFeeVnd: null,
        totalVnd: null,
        freeShipRemainingVnd: null,
      },
    });
  });
  const dialog = await details(page);
  await received;
  await dialog.getByRole("button", { name: "‹ Details", exact: true }).click();
  await dialog.getByLabel("STREET AND HOUSE NUMBER", { exact: true }).fill("MOCK house 13");
  await dialog.getByRole("button", { name: "REVIEW ORDER", exact: true }).click();
  await expect(dialog.getByText("Delivery is unsupported.", { exact: true })).toBeVisible();
  releaseOld!();
  await expect(dialog.getByRole("button", { name: "PLACE ORDER · —", exact: true })).toBeDisabled();
  await expect(dialog.getByText("99.000đ", { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("cane-storefront-cart"))).toContain(
    '"quantity":1',
  );
});

test("replay with expired link and missing bank details keeps the recorded order and support fallback", async ({
  page,
}) => {
  await page.route("**/api/v1/orders", (route) => {
    const result = checkoutResult(
      route.request().postDataJSON(),
      new URL(route.request().url()).origin,
    );
    return route.fulfill({
      status: 200,
      json: { ...result, viewUrl: null, bankInstructions: null },
    });
  });
  const dialog = await details(page, true);
  await dialog.getByRole("button", { name: "Bank transfer", exact: true }).click();
  await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
  await expect(dialog.getByText(/Bank instructions are unavailable/)).toBeVisible();
  await expect(dialog.getByText(/viewing link is unavailable/)).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Call CANE", exact: true })).toHaveAttribute(
    "href",
    "tel:0338825982",
  );
  await expect(dialog.getByRole("link", { name: "VIEW ORDER", exact: true })).toHaveCount(0);
});
