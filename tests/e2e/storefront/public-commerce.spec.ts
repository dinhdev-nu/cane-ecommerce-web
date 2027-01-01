import {
  test,
  expect,
  openPanel,
  seedCart,
  waitForStorefront,
  waitForPanelsClosed,
} from "./helpers/storefront";
import { mockPrices, mockShop } from "../../fixtures/storefront/public-data";

test.use({ expectedApiStatuses: [503] });

test("nine-line cart and VND remain inside the viewport across storefront breakpoints", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(
    (items) =>
      localStorage.setItem(
        "cane-storefront-cart",
        JSON.stringify({
          version: 1,
          state: { lines: items.map((item) => ({ productId: item.sku, quantity: 1 })) },
        }),
      ),
    mockPrices.items,
  );
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  for (const width of [320, 375, 390, 768, 1024, 1025, 1280, 1536]) {
    await page.setViewportSize({ width, height: 900 });
    const cart = await openPanel(page, "cart");
    await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: 332.000đ");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 1,
    );
    expect(overflow, `horizontal overflow at ${width}`).toBe(false);
    const bounds = await cart.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    await expect(cart.getByRole("button", { name: "CHECKOUT", exact: true })).toBeInViewport();
    if (width === 320 || width === 1025)
      await info.attach(`cart-${width}`, {
        body: await cart.screenshot(),
        contentType: "image/png",
      });
    await page.keyboard.press("Escape");
    await waitForPanelsClosed(page);
  }
  for (const width of [568, 768, 1024]) {
    await page.setViewportSize({ width, height: 360 });
    const cart = await openPanel(page, "cart");
    await expect(cart.getByRole("listitem").first()).toBeInViewport({ ratio: 0.98 });
    await expect(cart.getByRole("button", { name: "CHECKOUT", exact: true })).toBeInViewport({
      ratio: 1,
    });
    await page.keyboard.press("Escape");
    await waitForPanelsClosed(page);
  }
});

test("safe maximum price is exact and overflowing quantity never becomes a partial total", async ({
  page,
}) => {
  await page.route("**/api/v1/prices", (route) =>
    route.fulfill({
      json: {
        ...mockPrices,
        items: mockPrices.items.map((item, index) =>
          index ? item : { ...item, priceVnd: Number.MAX_SAFE_INTEGER },
        ),
      },
    }),
  );
  await page.addInitScript(() =>
    localStorage.setItem(
      "cane-storefront-cart",
      JSON.stringify({
        version: 1,
        state: {
          lines: [
            { productId: "cane-juice-bottle", quantity: 2 },
            { productId: "cane-tea", quantity: 1 },
          ],
        },
      }),
    ),
  );
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  await expect(page.locator("[data-product-price]").first()).toHaveText("9.007.199.254.740.991đ");
  const cart = await openPanel(page, "cart");
  await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: —");
  await expect(cart.locator("li").first()).toContainText("9.007.199.254.740.991đ each · —");
});
test("cart distinguishes loading, missing prices and a pending retry", async ({ page }) => {
  const first = Promise.withResolvers<void>();
  const retry = Promise.withResolvers<void>();
  let retrying = false;
  await page.route("**/api/v1/prices", async (route) => {
    if (retrying) {
      await retry.promise;
      return route.fulfill({ json: mockPrices });
    }
    await first.promise;
    return route.fulfill({ json: { ...mockPrices, items: mockPrices.items.slice(1) } });
  });
  try {
    await page.goto("/en/products");
    await waitForStorefront(page, "/en/products");
    await seedCart(page);
    const cart = await openPanel(page, "cart");
    const status = cart.getByRole("status");
    const button = cart.getByRole("button", { name: "Retry prices" });
    const expectLoading = async () => {
      await expect(status).toHaveText("Loading prices…");
      await expect(status.locator('svg[aria-hidden="true"]')).toBeVisible();
      await expect(button).toHaveCount(0);
      await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: —");
      await expect(cart.locator("[data-cart-line-price]")).toHaveText("—");
    };
    await expectLoading();
    first.resolve();
    await expect(status).toContainText("entire estimate is unavailable");
    await expect(button).toBeEnabled();
    retrying = true;
    await button.click();
    await expectLoading();
    retry.resolve();
    await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: 12.000đ");
    await expect(status).toHaveCount(0);
  } finally {
    first.resolve();
    retry.resolve();
  }
});

test("one shared price request, failed refresh invalidates old totals, retry preserves cart", async ({
  page,
}) => {
  let failed = false;
  let calls = 0;
  await page.route("**/api/v1/prices", (route) => {
    calls++;
    return failed
      ? route.fulfill({ status: 503, json: { code: "TEMPORARY_UNAVAILABLE" } })
      : route.fulfill({ json: mockPrices });
  });
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  await expect(page.locator("[data-product-price]").first()).toHaveText("12.000đ");
  expect(calls).toBe(1);
  await seedCart(page);
  let cart = await openPanel(page, "cart");
  await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: 12.000đ");
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
  failed = true;
  cart = await openPanel(page, "cart");
  await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: —");
  await expect(cart.getByText(/entire estimate is unavailable/)).toBeVisible();
  await expect(page.locator("[data-product-price]").first()).toContainText("Price unavailable");
  await expect(cart.locator("li")).toHaveCount(1);
  failed = false;
  await cart.getByRole("button", { name: "Retry prices", exact: true }).click();
  await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: 12.000đ");
});

test("missing SKU makes the whole total unknown; paused shop and all availability states still allow adding", async ({
  page,
}) => {
  await page.route("**/api/v1/prices", (route) =>
    route.fulfill({
      json: {
        ...mockPrices,
        items: mockPrices.items
          .slice(1)
          .concat([
            { sku: "future-product", priceVnd: 123, availability: "out", deliveryScope: "city" },
          ]),
      },
    }),
  );
  await page.addInitScript(() =>
    localStorage.setItem(
      "cane-storefront-cart",
      JSON.stringify({
        version: 1,
        state: {
          lines: [
            { productId: "cane-juice-bottle", quantity: 1 },
            { productId: "cane-tea", quantity: 2 },
          ],
        },
      }),
    ),
  );
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  const cards = page.locator("[data-product-card]");
  await expect(cards).toHaveCount(9);
  for (const button of await cards.getByRole("button", { name: /^Add .+ to cart$/ }).all())
    await expect(button).toBeEnabled();
  const cart = await openPanel(page, "cart");
  await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: —");
  await expect(cart.locator("li")).toHaveCount(2);
  await expect(cart.locator("li").last()).toContainText("70.000đ");
  await cart.getByRole("button", { name: "CHECKOUT", exact: true }).click();
  const checkout = page.locator("#storefront-checkout");
  await expect(checkout).toContainText("CANE is not accepting new orders right now.");
  const policy = checkout.getByRole("link", { name: "personal data policy", exact: true });
  await expect(policy).toHaveAttribute("href", "/en/privacy");
  await expect(policy).toHaveAttribute("target", "_blank");
  await expect(policy).toHaveAccessibleDescription("Opens in a new tab");
  await expect(policy.locator('svg[aria-hidden="true"]')).toBeVisible();
});

test("contact preserves the message with a shop API failure", async ({ page }) => {
  await page.route("**/api/v1/shop", (route) =>
    route.fulfill({ status: 503, json: { code: "TEMPORARY_UNAVAILABLE" } }),
  );
  await page.goto("/en/contact");
  await waitForStorefront(page, "/en/contact");
  await page.getByLabel("Your email", { exact: true }).fill("visitor@example.com");
  await page.getByLabel("Your sweet idea", { exact: true }).fill("Please keep this message.");
  await page.getByRole("button", { name: "SEND MESSAGE", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Sending isn’t available" }),
  ).toBeVisible();
  await expect(page.getByLabel("Your sweet idea", { exact: true })).toHaveValue(
    "Please keep this message.",
  );
});

test("privacy releases the intro and the footer groups Zalo with the social icons", async ({
  page,
}) => {
  await page.route("**/api/v1/shop", (route) =>
    route.fulfill({
      json: {
        ...mockShop,
        support: { phone: "0338825982", zaloUrl: "https://zalo.me/0338825982" },
      },
    }),
  );
  await page.goto("/en/privacy", { waitUntil: "domcontentloaded" });
  // The watchdog skips the reveal. Failed images use a different final caption.
  await page.locator('[data-initial-intro-stage="revealing"]').waitFor();
  await expect(page.locator("[data-intro-progress]")).toHaveAttribute("aria-valuenow", "100");
  await expect(page.locator("[data-intro-caption]").last()).toHaveText("READY, SET, CANE!");
  const policy = await waitForStorefront(page, "/en/privacy");
  await expect(policy.getByRole("heading", { level: 1 })).toHaveText("Personal Data Policy");
  await expect(policy.getByRole("link", { name: "0338825982" })).toHaveAttribute(
    "href",
    "tel:0338825982",
  );
  await expect(policy.getByRole("link", { name: "Zalo", exact: true })).toHaveAttribute(
    "href",
    "https://zalo.me/0338825982",
  );
  const social = page.locator("[data-footer-social]:visible");
  const footer = page.locator("footer").filter({ has: social });
  await expect(footer).toContainText("© 2026 CANE");
  await expect(footer.locator('a[href="/en/privacy"]')).toHaveCount(0);
  const zalo = social.getByRole("link", { name: "Zalo", exact: true });
  await expect(zalo).toHaveAttribute("href", "https://zalo.me/0338825982");
  await expect(zalo.locator("[data-zalo-mark]")).toBeVisible();
  await expect(page.getByText("MOCK browser shop")).toHaveCount(0);
  await page
    .getByRole("navigation", { name: "Footer" })
    .getByRole("link", { name: "CONTACT" })
    .click();
  await expect(page.locator('[data-transition-stage="covering"]')).toHaveCount(1);
  const contact = await waitForStorefront(page, "/en/contact");
  await expect(contact.getByRole("link", { name: /Zalo|0338825982/ })).toHaveCount(0);
});
