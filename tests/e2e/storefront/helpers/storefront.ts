import { test as base, expect, type Locator, type Page } from "@playwright/test";
import { mockPrices, mockShop } from "../../../fixtures/storefront/public-data";

export const missingPath = "/en/e2e-missing-page";

export const test = base.extend<{
  runtimeErrors: string[];
  publicApi: void;
  expectedApiStatuses: number[];
}>({
  expectedApiStatuses: [[], { option: true }],
  publicApi: [
    async ({ page }, use) => {
      if (!process.env.E2E_REAL_API) {
        await page.route("**/api/v1/prices", (route) =>
          route.fulfill({ json: mockPrices, headers: { "cache-control": "no-store" } }),
        );
        await page.route("**/api/v1/shop", (route) =>
          route.fulfill({ json: mockShop, headers: { "cache-control": "no-store" } }),
        );
      }
      await use();
    },
    { auto: true },
  ],
  runtimeErrors: [
    async ({ page, expectedApiStatuses }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() !== "error") return;
        if (
          /\/api\/v1\/(prices|shop|checkout\/quote|orders|guest\/order(?:\/cancel-request)?)$/.test(
            message.location().url,
          ) &&
          expectedApiStatuses.some((status) =>
            message.text().includes(`server responded with a status of ${status}`),
          )
        )
          return;
        // A real HTTP 404 is expected for the deliberately missing document only.
        if (
          message.location().url.endsWith(missingPath) &&
          /server responded with a status of 404/.test(message.text())
        )
          return;
        errors.push(message.text());
      });
      await use(errors);
      expect(errors, "Unexpected console errors, including hydration errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Wait for the actual route and released curtain, not an arbitrary page timeout. */
export async function waitForStorefront(
  page: Page,
  pathname: string,
  { overlayOpen = false }: { overlayOpen?: boolean } = {},
) {
  await expect(page).toHaveURL((url) => url.pathname === pathname);
  // global-not-found uses Next's internal pathname in its independent root.
  const main = page.locator(
    pathname === missingPath
      ? "main[data-storefront-not-found]:visible"
      : `main[data-page-path="${pathname}"]:visible`,
  );
  await expect(main).toHaveAttribute("data-motion-ready", "true");
  await expect(page.locator("html")).not.toHaveAttribute("data-initial-intro", "pending");
  await expect(page.locator("html")).not.toHaveAttribute("data-route-motion-hold", /.+/);
  await expect(page.locator("[data-transition-stage]")).toHaveCount(0);
  await expect
    .poll(() => main.evaluate((element) => (element as HTMLElement).inert))
    .toBe(overlayOpen);
  await expect(main.locator("[data-motion-scope]").first()).toHaveAttribute(
    "data-motion-ready",
    "true",
  );
  return main;
}

export async function waitForPanelsClosed(page: Page) {
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect
    .poll(() => page.locator("main:visible").evaluate((element) => (element as HTMLElement).inert))
    .toBe(false);
}

export async function revealHeader(page: Page) {
  await page.keyboard.press("Control+Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(10);
  await expect(page.locator("header[data-motion-ready]")).toHaveAttribute("data-hidden", "false");
}

export async function revealProductCard(card: Locator) {
  await card.scrollIntoViewIfNeeded();
  // The wrapper moves, not the article. Wait for its actual clearProps endpoint.
  await expect
    .poll(() =>
      card.evaluate((element) => {
        const reveal = element.closest("[data-product-reveal]");
        if (!reveal) throw new Error("Product reveal wrapper missing");
        const style = getComputedStyle(reveal);
        return style.opacity === "1" && style.transform === "none";
      }),
    )
    .toBe(true);
}

export async function seedCart(page: Page) {
  const card = page.getByRole("article", { name: "Cane Juice · Bottle", exact: true });
  await revealProductCard(card);
  await card.getByRole("button", { name: "Add Cane Juice · Bottle to cart", exact: true }).click();
  await expect(page.getByRole("button", { name: "Open cart, 1 items", exact: true })).toBeVisible();
}

export async function openPanel(page: Page, panel: "menu" | "cart") {
  if (panel === "menu") await revealHeader(page);
  await page.getByRole("button", { name: panel === "menu" ? "MENU" : /Open cart/ }).click();
  const dialog = page.locator(`#storefront-${panel}`);
  await expect(dialog).toHaveAttribute("open", "");
  await expect
    .poll(() =>
      dialog.evaluate((element) => {
        const style = getComputedStyle(element);
        const transform = new DOMMatrixReadOnly(style.transform);
        return Math.abs(transform.a - 1) < 0.001 && Number(style.opacity) === 1;
      }),
    )
    .toBe(true);
  return dialog;
}

/** One repeatable panel circuit. No order is submitted in shell lifecycle checks. */
export async function panelCircuit(page: Page) {
  await openPanel(page, "menu");
  await page.getByRole("button", { name: "CLOSE", exact: true }).click();
  await waitForPanelsClosed(page);
  const cart = await openPanel(page, "cart");
  await cart.getByRole("button", { name: "CHECKOUT", exact: true }).click();
  const checkout = page.locator("#storefront-checkout");
  await expect(checkout).toHaveAttribute("open", "");
  await expect
    .poll(() => checkout.evaluate((element) => Number(getComputedStyle(element).opacity)))
    .toBe(1);
  await checkout.getByRole("button", { name: "Close checkout", exact: true }).click();
  await waitForPanelsClosed(page);
}

/** Start and finish on Home; reuse the same document and its shared providers. */
export async function routeCircuit(page: Page) {
  await revealHeader(page);
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "PRODUCTS", exact: true })
    .click();
  await waitForStorefront(page, "/en/products");
  await page.getByRole("contentinfo").getByRole("link", { name: "STORY", exact: true }).click();
  const story = await waitForStorefront(page, "/en/story");
  // Exercise the retained route's own motion boundary, not just its navigation link.
  await expect(story.locator("[data-story-motion]")).toHaveCount(1);
  await expect(story.locator("[data-story-chapter]")).toHaveCount(5);
  await page.getByRole("contentinfo").getByRole("link", { name: "CONTACT", exact: true }).click();
  await waitForStorefront(page, "/en/contact");
  await revealHeader(page);
  await page.getByRole("link", { name: "CANE home", exact: true }).click();
  await waitForStorefront(page, "/en");
}
