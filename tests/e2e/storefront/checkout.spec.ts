import type { Locator, Page, Route } from "@playwright/test";
import {
  test,
  expect,
  openPanel,
  revealProductCard,
  seedCart,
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
import { mockPrices } from "../../fixtures/storefront/public-data";

test.skip(
  Boolean(process.env.E2E_REAL_API),
  "Mock checkout cases run separately from real API acceptance.",
);
const orderVerificationKey = "cane-checkout-order-verification:v1";

test.use({ expectedApiStatuses: [409, 422, 503] });
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/v1/shop", (route) => route.fulfill({ json: checkoutShop }));
  await page.addInitScript(() => {
    const seeded = "cane-e2e-checkout-cart-seeded";
    if (sessionStorage.getItem(seeded)) return;
    localStorage.setItem(
      "cane-storefront-cart",
      JSON.stringify({
        version: 1,
        state: { lines: [{ productId: "cane-juice-bottle", quantity: 1 }] },
      }),
    );
    sessionStorage.setItem(seeded, "1");
  });
  await page.route("**/api/v1/checkout/quote", (route) =>
    route.fulfill({ json: checkoutQuote(route.request().postDataJSON()) }),
  );
});

async function details(
  page: Page,
  pickup = false,
  pathname = "/en/products",
  backgroundScroll = 0,
) {
  await page.goto(pathname);
  await waitForStorefront(page, pathname);
  if (backgroundScroll) await page.evaluate((y) => window.scrollTo(0, y), backgroundScroll);
  const dialog = await openCheckout(page);
  await reviewDetails(page, dialog, pickup);
  return dialog;
}

async function openCheckout(page: Page) {
  const cart = await openPanel(page, "cart");
  await cart.getByRole("button", { name: "CHECKOUT", exact: true }).click();
  const dialog = page.locator("#storefront-checkout");
  await expect(dialog).toHaveAttribute("open", "");
  return dialog;
}

async function reviewDetails(page: Page, dialog: Locator, pickup: boolean) {
  const pickupButton = dialog.getByRole("button", { name: "Pick up", exact: true });
  if (pickup) await pickupButton.click();
  await pickupButton.focus();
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
  await expect(dialog.getByRole("link", { name: /personal data policy/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(review).toBeFocused();
  await review.press("Enter");
}

async function recordOrders(page: Page, firstResponse: (route: Route) => Promise<void>) {
  const writes: { raw: string | null; key: string }[] = [];
  const orders = new Map<string, ReturnType<typeof checkoutResult>>();
  await page.route("**/api/v1/orders", async (route) => {
    const request = route.request();
    const key = request.headers()["idempotency-key"];
    writes.push({ key, raw: request.postData() });
    const existing = orders.get(key);
    if (existing) return route.fulfill({ status: 200, json: existing });
    const result = checkoutResult(request.postDataJSON(), new URL(request.url()).origin);
    orders.set(key, result);
    if (orders.size === 1) return firstResponse(route);
    return route.fulfill({ status: 201, json: result });
  });
  return { writes, orders };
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
    await page.goto("/en/products");
    await waitForStorefront(page, "/en/products");
    const cart = await openPanel(page, "cart");
    await cart.getByRole("button", { name: "CHECKOUT", exact: true }).click();
    const checkout = page.locator("#storefront-checkout");
    const delivery = checkout.getByRole("button", { name: "Delivery", exact: true });
    const pickup = checkout.getByRole("button", { name: "Pick up", exact: true });
    const loading = checkout.getByText("Loading store information…", { exact: true });
    const unavailable = checkout.getByText(/Delivery is currently unavailable/);
    await expect(loading).toBeVisible();
    await expect(loading.locator('svg[aria-hidden="true"]')).toBeVisible();
    await expect(unavailable).toHaveCount(0);
    await expectVerticalGap(loading, delivery, 13.6);

    releaseShop.resolve();
    const error = checkout.getByText(
      "Store information is unavailable. Your details and cart are kept.",
      { exact: true },
    );
    const retry = checkout.getByRole("button", { name: "Retry store information", exact: true });
    await expect(error).toBeVisible();
    await expect(checkout.getByRole("alert").getByText("!", { exact: true })).toBeVisible();
    await expect(unavailable).toHaveCount(0);
    await expectVerticalGap(checkout.getByRole("alert"), retry, 8);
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

test("narrow checkout starts each step at the top and retains the address on edit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const dialog = await details(page);
  const viewport = dialog.locator(":scope > div").first();
  await expect(dialog.getByRole("button", { name: /^PLACE ORDER/ })).toBeEnabled();
  await expect(viewport).toHaveJSProperty("scrollTop", 0);
  await dialog.getByRole("button", { name: "‹ Details", exact: true }).click();
  await expect(dialog.getByLabel("STREET AND HOUSE NUMBER")).toHaveValue("MOCK house 12");
  await expect(viewport).toHaveJSProperty("scrollTop", 0);
});

test("changing payment retains the summary but only the new quote can be submitted", async ({
  page,
}) => {
  const release = Promise.withResolvers<void>();
  const submit = Promise.withResolvers<void>();
  const requests: OrderRequest[] = [];
  await page.route("**/api/v1/checkout/quote", async (route) => {
    const body = route.request().postDataJSON() as QuoteInput;
    const bank = body.paymentMethod === "bank_transfer";
    if (bank) await release.promise;
    await route.fulfill({ json: checkoutQuote(body, bank ? 14000 : 12000) });
  });
  await page.route("**/api/v1/orders", async (route) => {
    requests.push(route.request().postDataJSON());
    await submit.promise;
    await route.fulfill({ status: 503, json: { error: { code: "SERVICE_UNAVAILABLE" } } });
  });
  try {
    const dialog = await details(page);
    const place = dialog.getByRole("button", { name: /^PLACE ORDER/ });
    await expect(place).toContainText("27.000đ");
    await dialog.getByRole("button", { name: "Bank transfer", exact: true }).click();
    await expect(dialog.getByRole("button", { name: "CALCULATING TOTAL…" })).toBeDisabled();
    await expect(dialog.getByText("27.000đ", { exact: true })).toBeVisible();
    await expect(place).toHaveCount(0);
    expect(requests).toHaveLength(0);
    release.resolve();
    await expect(place).toContainText("29.000đ");
    const height = await dialog.evaluate((el) => el.clientHeight);
    await place.click();
    await expect(dialog.getByRole("button", { name: "SENDING ORDER…" })).toBeDisabled();
    await expect(dialog.getByRole("button", { name: "Edit cart" })).toBeDisabled();
    await expect(dialog.getByRole("button", { name: "Cash (COD)" })).toBeDisabled();
    await expect(dialog.getByText("29.000đ", { exact: true })).toBeVisible();
    await expect(dialog).toHaveJSProperty("clientHeight", height);
    await expect.poll(() => requests.length).toBe(1);
    expect(requests[0]).toMatchObject({ paymentMethod: "bank_transfer", expectedTotalVnd: 29000 });
    submit.resolve();
    await expect(dialog.getByRole("button", { name: "RETRY SAME REQUEST" })).toBeVisible();
  } finally {
    release.resolve();
    submit.resolve();
  }
});

test("quote item issues offer the matching correction and prevent ordering", async ({ page }) => {
  let issue = "OUTSIDE_NEAR_AREA";
  await page.route("**/api/v1/checkout/quote", (route) => {
    const quote = checkoutQuote(route.request().postDataJSON());
    return route.fulfill({
      json: {
        ...quote,
        canSubmit: false,
        itemErrors: [{ sku: quote.items[0].sku, code: issue, message: "Check this item." }],
      },
    });
  });
  const dialog = await details(page);
  const item = dialog.getByRole("listitem");
  const place = dialog.getByRole("button", { name: "PLACE ORDER", exact: true });
  await expect(item.getByRole("alert")).toContainText("supported delivery ward");
  await expect(place).toBeDisabled();
  await item.getByRole("button", { name: "EDIT ADDRESS" }).click();
  await expect(dialog.getByLabel("STREET AND HOUSE NUMBER")).toHaveValue("MOCK house 12");
  issue = "INSUFFICIENT_STOCK";
  await dialog.getByLabel("WARD", { exact: true }).selectOption("19753");
  await dialog.getByRole("button", { name: "REVIEW ORDER" }).click();
  await expect(item.getByRole("alert")).toContainText("Not enough stock for 1 bottle.");
  await expect(place).toBeDisabled();
  await item.getByRole("button", { name: "Edit quantity" }).click();
  await expect(page.locator("#storefront-cart")).toBeVisible();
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
  const error = checkout
    .getByRole("alert")
    .filter({ hasText: "Could not check your order. Your cart and details are kept." });
  const retry = checkout.getByRole("button", { name: "Retry quote", exact: true });
  const paymentHelp = checkout.getByText("Pay in cash when your order arrives.", { exact: true });
  const place = checkout.getByRole("button", { name: /^PLACE ORDER/ });
  await expect(error).toBeVisible();
  await expect(place).toBeDisabled();
  await expectVerticalGap(error, retry, 17);
  await expect(checkout.getByRole("button", { name: "Edit cart", exact: true })).toBeEnabled();
  await expect(paymentHelp).not.toBeVisible();

  recovered = true;
  await retry.click();
  await expect(error).toHaveCount(0);
  await expect(place).toBeEnabled();
  await expect(paymentHelp).toBeVisible();
});

test("panel scroll hints show their fade before scrolling, even with keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 360 });
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");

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
  await page.goto("/en/orders/view#t=mock.private.token");
  await waitForStorefront(page, "/en/orders/view", { overlayOpen: true });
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
        fulfillment === "delivery" ? "/en/products" : payment === "cod" ? "/en/contact" : "/en";
      const dialog = await details(page, fulfillment === "pickup", pathname, 400);
      const backgroundScroll = await page.evaluate(() => scrollY);
      if (payment === "bank_transfer")
        await dialog.getByRole("button", { name: "Bank transfer", exact: true }).click();
      const submit = dialog.getByRole("button", { name: /^PLACE ORDER/ });
      await expect(submit).toBeEnabled();
      await submit.dblclick();
      await expect(
        dialog.getByRole("heading", {
          name: payment === "bank_transfer" ? "BANK TRANSFER" : "THANK YOU!",
        }),
      ).toBeVisible();
      expect(writes).toHaveLength(1);
      expect(writes[0].key).toMatch(/^[a-f0-9-]{36}$/);
      expect(writes[0].body.address).toEqual(
        fulfillment === "pickup" ? null : { wardCode: "19885", line1: "MOCK house 12" },
      );
      expect(writes[0].body.expectedTotalVnd).toBe(fulfillment === "pickup" ? 12000 : 27000);
      await expect(dialog.getByText("Unpaid", { exact: true })).toBeVisible();
      await expect(dialog.getByRole("link", { name: "VIEW ORDER", exact: true })).toHaveAttribute(
        "href",
        "/en/orders/view#t=mock.private.token",
      );
      if (payment === "bank_transfer") {
        await expect(
          dialog.getByText("MOCK VietinBank", { exact: true }).filter({ visible: true }),
        ).toBeVisible();
        const qr = dialog.getByRole("img", { name: "Bank transfer QR for order CANEABC123" });
        await expect(qr).toBeVisible();
        await expect(qr).toHaveAttribute("src", /^blob:/);
        await expect(dialog.getByRole("link", { name: "Save QR" })).toHaveAttribute(
          "download",
          "CANEABC123-QR.png",
        );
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

      if (fulfillment === "delivery") {
        await seedCart(page);
        await openCheckout(page);
        await expect(dialog.getByLabel("FULL NAME", { exact: true })).toHaveValue("");
        await expect(dialog.getByText("CANEABC123", { exact: true })).toHaveCount(0);
        expect(writes).toHaveLength(1);
        // The same recipient, products and payment method now represent a new intent.
        await reviewDetails(page, dialog, false);
        if (payment === "bank_transfer")
          await dialog.getByRole("button", { name: "Bank transfer", exact: true }).click();
        await submit.click();
        await expect(dialog.getByRole("link", { name: "VIEW ORDER" })).toBeVisible();
        expect(writes).toHaveLength(2);
        expect(writes[1].body).toEqual(writes[0].body);
        expect(writes[1].key).not.toBe(writes[0].key);
      }
    });
  }

test("the backdrop and Escape cannot dismiss checkout during submission", async ({
  page,
}, info) => {
  const release = Promise.withResolvers<void>();
  await page.route("**/api/v1/orders", async (route) => {
    await release.promise;
    const request = route.request();
    await route.fulfill({
      status: 201,
      json: checkoutResult(request.postDataJSON(), new URL(request.url()).origin),
    });
  });
  const dialog = await details(page);
  const tapOutside = (y: number) =>
    info.project.use.hasTouch ? page.touchscreen.tap(6, y) : page.mouse.click(6, y);
  try {
    await dialog.getByRole("button", { name: "Bank transfer", exact: true }).click();
    await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
    await expect(dialog.getByRole("button", { name: "Close checkout" })).toBeDisabled();
    await page.keyboard.press("Escape");
    await tapOutside(400);
    await expect(dialog).toHaveAttribute("data-state", "open");
  } finally {
    release.resolve();
  }
  await expect(
    dialog.getByText("MOCK VietinBank", { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  // Use a distinct touch target so the browser doesn't group it as a double tap.
  await tapOutside(170);
  await waitForPanelsClosed(page);
  await seedCart(page);
  await openCheckout(page);
  await expect(dialog.getByLabel("FULL NAME", { exact: true })).toHaveValue("");
});

test("the order link tab reflects purchases and new items from the checkout tab", async ({
  page,
  context,
}) => {
  const dialog = await details(page);
  await page.route("**/api/v1/orders", (route) =>
    route.fulfill({
      status: 201,
      json: checkoutResult(route.request().postDataJSON(), new URL(page.url()).origin),
    }),
  );
  const other = await context.newPage();
  await other.emulateMedia({ reducedMotion: "reduce" });
  await other.route("**/api/v1/prices", (route) => route.fulfill({ json: mockPrices }));
  await other.route("**/api/v1/shop", (route) => route.fulfill({ json: checkoutShop }));
  await other.route("**/api/v1/guest/order", (route) => route.fulfill({ json: guestOrder() }));
  await other.goto("/en/orders/view#t=mock.private.token");
  await waitForStorefront(other, "/en/orders/view", { overlayOpen: true });
  await page.bringToFront();
  await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
  await expect(dialog.getByRole("heading", { name: "THANK YOU!" })).toBeVisible();
  await other.bringToFront();
  await other.getByRole("button", { name: "Close order" }).click();
  await waitForPanelsClosed(other);
  const cart = await openPanel(other, "cart");
  await expect(cart.locator("[data-cart-empty]")).toBeVisible();
  await expect(cart.getByRole("button", { name: "CHECKOUT", exact: true })).toHaveCount(0);
  await page.bringToFront();
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
  await seedCart(page);
  await expect(cart.getByRole("button", { name: "CHECKOUT", exact: true })).toBeVisible();
  await other.close();
});

test("a new submission checks the cart even before a storage notification arrives", async ({
  page,
}) => {
  const { writes } = await recordOrders(page, (route) => route.abort());
  const dialog = await details(page);
  const place = dialog.getByRole("button", { name: /^PLACE ORDER/ });
  await expect(place).toBeEnabled();
  // A same-document write simulates the gap before another tab's event is delivered.
  await page.evaluate(() => localStorage.removeItem("cane-storefront-cart"));
  await place.click();
  await expect(dialog.getByText(/Your cart is empty/)).toBeVisible();
  await expect(dialog.getByLabel("FULL NAME", { exact: true })).toHaveValue("Guest Test");
  expect(writes).toHaveLength(0);
});

test("only the most recent copy action can update bank feedback", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(value: string) {
          if (value === "0338825982") {
            await new Promise<void>((resolve) => {
              window.addEventListener("finish-account-copy", () => resolve(), { once: true });
            });
          } else if (value === "CANEABC123") {
            throw new Error("Copy blocked");
          }
        },
      },
    });
  });
  await page.route("**/api/v1/orders", (route) =>
    route.fulfill({
      status: 201,
      json: checkoutResult(route.request().postDataJSON(), new URL(route.request().url()).origin),
    }),
  );
  const dialog = await details(page);
  await dialog.getByRole("button", { name: "Bank transfer", exact: true }).click();
  await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
  await dialog.getByRole("button", { name: "Bank details" }).click();
  await dialog.getByRole("button", { name: "Copy account number" }).click();
  await expect(dialog.getByText("Copied.")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Copy transfer content" }).click();
  const failure = dialog.getByRole("status").filter({ hasText: /reference/ });
  await expect(failure).toBeVisible();
  await page.evaluate(async () => {
    window.dispatchEvent(new Event("finish-account-copy"));
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  await expect(failure).toBeVisible();
  await expect(dialog.getByText("Copied.")).toHaveCount(0);
});

test("a language change warns before losing checkout details even after closing checkout", async ({
  page,
}) => {
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  const dialog = await openCheckout(page);
  const email = dialog.getByLabel("EMAIL FOR ORDER UPDATES");
  await email.fill("a@b..com");
  await email.blur();
  await expect(dialog.getByText("Enter a valid email for order updates.")).toBeVisible();
  await email.fill("draft@example.invalid");
  await expect(email).toHaveAttribute("aria-invalid", "false");
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
  const menu = await openPanel(page, "menu");
  const switcher = menu.getByRole("button", { name: "Chuyển sang tiếng Việt" });
  const prompts: string[] = [];
  page.on("dialog", async (prompt) => {
    prompts.push(prompt.type());
    if (prompts.length === 1) await prompt.dismiss();
    else await prompt.accept();
  });
  await switcher.click();
  expect(prompts).toEqual(["confirm"]);
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
  await openCheckout(page);
  await expect(email).toHaveValue("draft@example.invalid");
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
  await openPanel(page, "menu");
  await switcher.click();
  await waitForStorefront(page, "/products");
  expect(prompts).toEqual(["confirm", "confirm"]);
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href])),
  ).not.toContain("draft@example.invalid");
});

test("INSUFFICIENT_STOCK identifies the sold-out product by its display name", async ({ page }) => {
  await page.route("**/api/v1/orders", (route) =>
    route.fulfill({
      status: 409,
      json: {
        error: {
          code: "INSUFFICIENT_STOCK",
          fieldErrors: {},
          itemErrors: [
            {
              sku: "cane-juice-bottle",
              code: "INSUFFICIENT_STOCK",
              message: "Insufficient stock.",
              available: 0,
            },
          ],
        },
      },
    }),
  );
  const dialog = await details(page);
  await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
  await expect(
    dialog.getByText("Cane Juice · Bottle: Out of stock.", { exact: true }),
  ).toBeVisible();
});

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
        headers: { "x-request-id": "quote-reference" },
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
  await expect(dialog.getByText(/Previous total 27.000đ/)).toBeVisible();
  await expect(dialog.getByText("Please confirm the updated total.")).toHaveCount(0);
  await expect(dialog.getByText("Support reference: quote-reference")).toBeVisible();
  expect(
    await page.evaluate((key) => sessionStorage.getItem(key), orderVerificationKey),
  ).toBeNull();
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
  const { writes, orders } = await recordOrders(page, (route) =>
    route.fulfill({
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
    }),
  );
  const dialog = await details(page, true);
  await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
  await expect(dialog.getByRole("button", { name: /^WAIT/ })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "‹ Details", exact: true })).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "Edit cart", exact: true })).toHaveCount(0);
  await expect(dialog.getByText(/mock-request/)).toBeVisible();
  expect(orders.size).toBe(1);
  await dialog.getByRole("button", { name: "Close checkout", exact: true }).click();
  await waitForPanelsClosed(page);
  await openCheckout(page);
  await dialog.getByRole("button", { name: "RETRY SAME REQUEST", exact: true }).click();
  await expect(dialog.getByRole("heading", { name: "THANK YOU!" })).toBeVisible();
  expect(writes).toHaveLength(2);
  expect(writes[1]).toEqual(writes[0]);
  expect(orders.size).toBe(1);
  expect(
    await page.evaluate((key) => sessionStorage.getItem(key), orderVerificationKey),
  ).toBeNull();
});

test("an updated quote on retry cannot replace the quote for an edited cart", async ({ page }) => {
  const writes: OrderRequest[] = [];
  await page.route("**/api/v1/orders", (route) => {
    const body = route.request().postDataJSON() as OrderRequest;
    writes.push(body);
    const error =
      writes.length === 1
        ? { code: "SERVICE_UNAVAILABLE" }
        : { code: "QUOTE_CHANGED", quote: checkoutQuote(body, 14000) };
    return route.fulfill({
      status: writes.length === 1 ? 503 : 409,
      json: { error: { ...error, message: "Retry", fieldErrors: {}, itemErrors: [] } },
    });
  });
  const dialog = await details(page);
  await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
  const retry = dialog.getByRole("button", { name: "RETRY SAME REQUEST" });
  await expect(retry).toBeVisible();
  await dialog.getByRole("button", { name: "Close checkout" }).click();
  await waitForPanelsClosed(page);
  const card = page.getByRole("article", { name: "Cane Juice · Bottle", exact: true });
  await revealProductCard(card);
  await card.getByRole("button", { name: "Add Cane Juice · Bottle to cart" }).click();
  await expect(page.getByRole("button", { name: "Open cart, 2 items" })).toBeVisible();
  await openCheckout(page);
  await retry.click();
  await expect(dialog.getByRole("alert")).toContainText("Your previous order was not placed");
  await expect(dialog.getByRole("heading", { name: "Products (2)" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /^CONFIRM NEW TOTAL/ })).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: /^PLACE ORDER.*39.000đ/ })).toBeEnabled();
  expect(writes).toHaveLength(2);
  expect(writes[1]).toEqual(writes[0]);
});

for (const reloadWhileSending of [false, true]) {
  test(`checkout verifies the previous order when reloaded ${reloadWhileSending ? "while sending" : "after losing the response"}`, async ({
    page,
  }) => {
    const pathname = reloadWhileSending ? "/en/contact" : "/en/products";
    const releaseResponse = Promise.withResolvers<void>();
    const { writes, orders } = await recordOrders(page, async (route) => {
      if (reloadWhileSending) await releaseResponse.promise;
      await route.abort("aborted");
    });
    const dialog = await details(page, false, pathname);
    const cartBefore = await page.evaluate(() => localStorage.getItem("cane-storefront-cart"));
    expect(cartBefore).toContain("cane-juice-bottle");
    await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();

    try {
      await expect.poll(() => orders.size).toBe(1);
      await expect(
        dialog.getByRole("button", {
          name: reloadWhileSending ? "SENDING ORDER…" : "RETRY SAME REQUEST",
          exact: true,
        }),
      ).toBeVisible();
      const storage = await page.evaluate(() =>
        JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }),
      );
      expect(storage).not.toContain(writes[0].key);
      expect(storage).not.toMatch(
        /Guest Test|guest@example|0338 825 982|MOCK house|mock.private.token/,
      );
      if (reloadWhileSending) {
        await page.route("**/api/v1/shop", (route) =>
          route.fulfill({ json: { ...checkoutShop, support: null } }),
        );
      }
      page.once("dialog", (warning) => warning.accept());
      await page.reload();
    } finally {
      releaseResponse.resolve();
    }

    await waitForStorefront(page, pathname);
    expect(await page.evaluate(() => localStorage.getItem("cane-storefront-cart"))).toBe(
      cartBefore,
    );
    await openCheckout(page);
    await expect(dialog.getByText(/Check your confirmation email/)).toBeVisible();
    expect(await page.evaluate((key) => sessionStorage.getItem(key), orderVerificationKey)).toBe(
      "1",
    );
    if (reloadWhileSending) {
      await dialog.getByRole("link", { name: "Contact CANE" }).click();
      await expect(page).toHaveURL(/\/en\/contact#contact$/);
      await waitForPanelsClosed(page);
      await openCheckout(page);
      await expect(dialog.getByText(/Check your confirmation email/)).toBeVisible();
    } else {
      await expect(dialog.getByRole("link", { name: "Call CANE" })).toHaveAttribute(
        "href",
        "tel:0338825982",
      );
      await expect(dialog.getByRole("link", { name: "Contact on Zalo" })).toHaveAttribute(
        "href",
        "https://zalo.me/0338825982",
      );
    }
    await expect(
      dialog.getByRole("button", { name: /^(PLACE ORDER|RETRY SAME REQUEST|REVIEW ORDER)/ }),
    ).toHaveCount(0);
    expect(writes).toHaveLength(1);

    await dialog.getByRole("button", { name: /CONTINUE TO CHECKOUT/ }).press("Enter");
    await expect(dialog.getByRole("button", { name: "Close checkout" })).toBeFocused();
    await expect(dialog.getByLabel("FULL NAME", { exact: true })).toHaveValue("");
    await expect(dialog.getByRole("button", { name: "REVIEW ORDER" })).toBeDisabled();
    expect(
      await page.evaluate((key) => sessionStorage.getItem(key), orderVerificationKey),
    ).toBeNull();
    expect(writes).toHaveLength(1);

    await reviewDetails(page, dialog, false);
    await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
    await expect(dialog.getByRole("heading", { name: "THANK YOU!" })).toBeVisible();
    expect(writes).toHaveLength(2);
    expect(orders.size).toBe(2);
  });
}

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
  await expect(dialog.getByRole("button", { name: "CALCULATING TOTAL…" })).toBeDisabled();
  await dialog.getByLabel("STREET AND HOUSE NUMBER", { exact: true }).fill("MOCK house 13");
  await dialog.getByRole("button", { name: "REVIEW ORDER", exact: true }).click();
  await expect(dialog.getByText("Delivery is unsupported.", { exact: true })).toBeVisible();
  releaseOld!();
  await expect(dialog.getByRole("button", { name: /^PLACE ORDER/ })).toHaveCount(0);
  await expect(dialog.getByText("99.000đ", { exact: true })).toHaveCount(0);
  await dialog.getByRole("button", { name: "EDIT ADDRESS" }).click();
  await expect(dialog.getByLabel("STREET AND HOUSE NUMBER")).toHaveValue("MOCK house 13");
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
