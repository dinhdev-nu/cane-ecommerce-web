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
  await page.goto("/products");
  await waitForStorefront(page, "/products");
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
  await page.goto("/products");
  await waitForStorefront(page, "/products");
  await expect(page.locator("[data-product-price]").first()).toHaveText("9.007.199.254.740.991đ");
  const cart = await openPanel(page, "cart");
  await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: —");
  await expect(cart.locator("li").first()).toContainText("9.007.199.254.740.991đ each · —");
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
  await page.goto("/products");
  await waitForStorefront(page, "/products");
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
  await page.goto("/products");
  await waitForStorefront(page, "/products");
  const cards = page.locator("[data-product-card]");
  await expect(cards).toHaveCount(9);
  for (const button of await cards.getByRole("button", { name: /^Add .+ to cart$/ }).all())
    await expect(button).toBeEnabled();
  const cart = await openPanel(page, "cart");
  await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: —");
  await expect(cart.locator("li")).toHaveCount(2);
  await expect(cart.locator("li").last()).toContainText("70.000đ");
  await expect(page.locator("[data-shop-information]")).toContainText(
    "New orders are currently paused",
  );
});

test("shop failure is independent of prices and contact message is preserved", async ({ page }) => {
  let failed = true;
  await page.route("**/api/v1/shop", (route) =>
    failed
      ? route.fulfill({ status: 503, json: { code: "TEMPORARY_UNAVAILABLE" } })
      : route.fulfill({
          json: {
            ...mockShop,
            support: { phone: "0338825982", zaloUrl: "https://zalo.me/0338825982" },
          },
        }),
  );
  await page.goto("/contact");
  await waitForStorefront(page, "/contact");
  await page.getByLabel("Your email", { exact: true }).fill("visitor@example.com");
  await page.getByLabel("Your sweet idea", { exact: true }).fill("Please keep this message.");
  await page.getByRole("button", { name: "SEND MESSAGE", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Sending isn’t available" }),
  ).toBeVisible();
  await expect(page.getByLabel("Your sweet idea", { exact: true })).toHaveValue(
    "Please keep this message.",
  );
  const shop = page.locator("[data-shop-information]");
  await expect(shop).toContainText("Shop information is unavailable");
  failed = false;
  await shop.getByRole("button", { name: "Retry shop information", exact: true }).click();
  await expect(shop.getByRole("link", { name: "0338825982" })).toHaveAttribute(
    "href",
    "tel:0338825982",
  );
  await expect(shop.getByRole("link", { name: "Zalo", exact: true })).toHaveAttribute(
    "href",
    "https://zalo.me/0338825982",
  );
});
