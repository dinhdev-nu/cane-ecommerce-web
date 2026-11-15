import {
  test,
  expect,
  openPanel,
  seedCart,
  waitForPanelsClosed,
  waitForStorefront,
  revealHeader,
} from "./helpers/storefront";

const catalog = [
  { id: "cane-juice-bottle", name: "Cane Juice · Bottle", unit: "Bottle 300 ml" },
  { id: "cane-juice-cup", name: "Cane Juice · Cup", unit: "Cup 500 ml (with ice)" },
  { id: "cane-tea", name: "Cane Tea", unit: "Pouch 100 g" },
  { id: "cane-candy", name: "Cane Candy", unit: "Pouch 150 g" },
  { id: "cane-syrup", name: "Cane Syrup", unit: "Bottle 330 ml" },
  { id: "cane-molasses", name: "Cane Molasses", unit: "Jar 450 g" },
  { id: "raw-cane-sugar", name: "Raw Cane Sugar", unit: "Pouch 500 g" },
  { id: "whole-cane-sugar", name: "Whole Cane Sugar", unit: "Pouch 500 g" },
  { id: "cane-vinegar", name: "Cane Vinegar", unit: "Bottle 330 ml" },
];

test("catalog prices and the shared cart survive navigation and reload", async ({
  page,
}, testInfo) => {
  await page.goto("/products");
  await waitForStorefront(page, "/products");
  const cards = page.locator("[data-product-card]");
  await expect(cards).toHaveCount(9);
  await expect(cards.locator("h3")).toHaveText(catalog.map(({ name }) => name));
  await expect(cards.locator("[data-product-price]")).toHaveText([
    "12.000đ",
    "15.000đ",
    "35.000đ",
    "45.000đ",
    "20.000đ",
    "35.000đ",
    "70.000đ",
    "75.000đ",
    "25.000đ",
  ]);
  for (const [index, card] of (await cards.all()).entries()) {
    await expect(card.getByRole("button", { name: /^Add .+ to cart$/ })).toBeEnabled();
    await card.scrollIntoViewIfNeeded();
    // The entrance begins after scrolling, as in seedCart; aim only once it settles.
    await expect
      .poll(() =>
        card.evaluate((element) => {
          const style = getComputedStyle(element);
          return style.opacity === "1" && style.transform === "none";
        }),
      )
      .toBe(true);
    const infoButton = card.getByRole("button", { name: `Product info: ${catalog[index].name}` });
    await infoButton.click();
    await expect(infoButton).toHaveAttribute("aria-expanded", "true");
    await expect(card.locator('[id^="details-"]')).toHaveCSS("opacity", "1");
    const unit = card.getByText(catalog[index].unit, { exact: true });
    await expect(unit).toBeVisible();
    const cardBounds = await card.boundingBox();
    const unitBounds = await unit.boundingBox();
    expect(cardBounds).not.toBeNull();
    expect(unitBounds).not.toBeNull();
    expect(unitBounds!.x).toBeGreaterThanOrEqual(cardBounds!.x);
    expect(unitBounds!.x + unitBounds!.width).toBeLessThanOrEqual(
      cardBounds!.x + cardBounds!.width,
    );
    expect(unitBounds!.y + unitBounds!.height).toBeLessThanOrEqual(
      cardBounds!.y + cardBounds!.height,
    );
    if (catalog[index].id === "cane-juice-cup")
      await testInfo.attach("cup-sale-unit", {
        body: await card.screenshot(),
        contentType: "image/png",
      });
    await infoButton.click();
    await expect(infoButton).toHaveAttribute("aria-expanded", "false");
  }

  await seedCart(page);
  await testInfo.attach("catalog-card", {
    body: await cards.first().screenshot(),
    contentType: "image/png",
  });
  await page.getByRole("button", { name: "Add Cane Juice · Bottle to cart", exact: true }).click();
  let cart = await openPanel(page, "cart");
  await expect(cart.getByRole("heading", { name: "YOUR CART 2", exact: true })).toBeVisible();
  await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: 24.000đ");
  await expect(cart.getByText(/Estimate excludes delivery/)).toBeVisible();
  await expect(cart.locator("li")).toHaveCount(1);
  await expect(cart.locator("li")).toContainText("Bottle 300 ml");
  await expect(cart).not.toContainText("$");
  await expect(cart.getByRole("button", { name: "CHECKOUT", exact: true })).toBeVisible();
  await testInfo.attach("pending-price-cart", {
    body: await cart.screenshot(),
    contentType: "image/png",
  });
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);

  await revealHeader(page);
  await page.getByRole("link", { name: "CANE home", exact: true }).click();
  await waitForStorefront(page, "/");
  cart = await openPanel(page, "cart");
  await expect(cart.getByRole("heading", { name: "YOUR CART 2", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
  await page.reload();
  await waitForStorefront(page, "/");
  cart = await openPanel(page, "cart");
  await expect(cart.getByRole("heading", { name: "YOUR CART 2", exact: true })).toBeVisible();
  await cart
    .getByRole("button", { name: "Decrease Cane Juice · Bottle quantity", exact: true })
    .click();
  await expect(cart.getByRole("heading", { name: "YOUR CART 1", exact: true })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("cane-storefront-cart")!)))
    .toEqual({
      version: 1,
      state: { lines: [{ productId: "cane-juice-bottle", quantity: 1 }] },
    });
  await cart
    .getByRole("button", { name: "Decrease Cane Juice · Bottle quantity", exact: true })
    .click();
  await expect(cart.getByRole("heading", { name: "YOUR CART 0", exact: true })).toBeVisible();
  await expect(cart.getByRole("button", { name: "CHECKOUT", exact: true })).toHaveCount(0);
  await expect(cart.getByRole("link", { name: "EXPLORE CANE PICKS", exact: true })).toBeVisible();
});

test("a version-1 cart restores all nine approved sale units", async ({ page }, testInfo) => {
  await page.addInitScript((products) => {
    localStorage.setItem(
      "cane-storefront-cart",
      JSON.stringify({
        version: 1,
        state: {
          lines: [
            ...products.map(({ id }) => ({ productId: id, quantity: 1 })),
            { productId: "unknown-sku", quantity: 4 },
          ],
        },
      }),
    );
  }, catalog);
  await page.goto("/products");
  await waitForStorefront(page, "/products");
  const cart = await openPanel(page, "cart");
  await expect(cart.getByRole("heading", { name: "YOUR CART 9", exact: true })).toBeVisible();
  await expect(cart.locator("li h3")).toHaveText(catalog.map(({ name }) => name));
  await expect(cart.locator("li p:first-of-type")).toHaveText(
    catalog.map(({ unit }) => `${unit} · QTY 1`),
  );
  await testInfo.attach("all-sale-units-cart", {
    body: await cart.screenshot(),
    contentType: "image/png",
  });
  await cart.getByRole("button", { name: "Remove Cane Juice · Cup", exact: true }).click();
  await expect(cart.locator("li h3")).toHaveText(
    catalog.filter(({ id }) => id !== "cane-juice-cup").map(({ name }) => name),
  );
  await expect(cart.getByRole("heading", { name: "YOUR CART 8", exact: true })).toBeVisible();
  await expect(cart.locator("[data-cart-total]")).toHaveText("ESTIMATE: 317.000đ");
});
