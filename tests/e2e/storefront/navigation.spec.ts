import type { Page } from "@playwright/test";
import {
  test,
  expect,
  missingPath,
  openPanel,
  revealHeader,
  waitForPanelsClosed,
  waitForStorefront,
} from "./helpers/storefront";

async function expectSection(page: Page, id: string) {
  await waitForStorefront(page, "/");
  await waitForPanelsClosed(page);
  await expect(page).toHaveURL((url) => url.pathname === "/" && !url.hash);
  await expect
    .poll(() =>
      page.locator('main[data-page-path="/"]:visible').evaluate((main, targetId) => {
        const target = main.querySelector<HTMLElement>(`[id="${targetId}"]`);
        if (!target) return Infinity;
        return Math.abs(
          target.getBoundingClientRect().top -
            (document.querySelector("header")?.offsetHeight ?? 0) -
            12,
        );
      }, id),
    )
    .toBeLessThan(3);
}

for (const [source, label, section] of [
  ["/products", "ABOUT", "classics"],
  ["/contact", "TAKE AWAY", "takeAway"],
] as const) {
  test(`${label} from ${source} uses the curtain, a clean Home URL and correct section`, async ({
    page,
  }) => {
    await page.goto(source);
    await waitForStorefront(page, source);
    const documentStarted = await page.evaluate(() => performance.timeOrigin);
    const menu = await openPanel(page, "menu");
    await menu.getByRole("link", { name: label, exact: true }).click();
    await expect(page.locator('[data-transition-stage="covering"]')).toHaveCount(1);
    await expectSection(page, section);
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(documentStarted);

    // Editorial scrolling should not insert a separate Back entry.
    const historyLength = await page.evaluate(() => history.length);
    const homeMenu = await openPanel(page, "menu");
    await homeMenu.getByRole("link", { name: label, exact: true }).click();
    await expectSection(page, section);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
    expect(await page.evaluate(() => history.state?.__NA)).toBe(true);
    await page.goBack();
    await waitForStorefront(page, source);
    await page.goForward();
    await waitForStorefront(page, "/");
  });
}

test("Home sections wait for menu exit, and logo/Home return to the top", async ({ page }) => {
  await page.goto("/");
  await waitForStorefront(page, "/");
  const historyLength = await page.evaluate(() => history.length);
  for (const [label, id] of [
    ["ABOUT", "classics"],
    ["TAKE AWAY", "takeAway"],
  ]) {
    const menu = await openPanel(page, "menu");
    await menu.getByRole("link", { name: label, exact: true }).click();
    await expectSection(page, id);
  }
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  const logo = page.getByRole("link", { name: "CANE home", exact: true });
  await logo.focus();
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(100);
  await logo.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(3);
  await expect(page.locator("[data-transition-stage]")).toHaveCount(0);
  await page.getByRole("contentinfo").getByRole("link", { name: "HOME", exact: true }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(3);
});

test("the first route choice survives another click during cover", async ({ page }) => {
  await page.goto("/");
  await waitForStorefront(page, "/");
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "PRODUCTS", exact: true })
    .click();
  await expect(page.locator('[data-transition-stage="covering"]')).toHaveCount(1);
  // The curtain allows pointer events through; exercise the second real link
  // without scrolling it into view and changing the first click's timing.
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "CONTACT", exact: true })
    .dispatchEvent("click", { button: 0 });
  await waitForStorefront(page, "/products");
  await expect(
    page
      .getByRole("navigation", { name: "Main navigation", exact: true })
      .getByRole("link", { name: "PRODUCTS", exact: true }),
  ).toHaveAttribute("href", "/products");
});

test("deep links and skip links target the visible page after route reuse", async ({ page }) => {
  await page.goto("/products#product-cane-juice-bottle");
  await waitForStorefront(page, "/products");
  const product = page.locator("main:visible #product-cane-juice-bottle");
  await expect(product).toBeInViewport();
  await expect(page).toHaveURL(/#product-cane-juice-bottle$/);
  await revealHeader(page);
  await page.getByRole("link", { name: "CANE home", exact: true }).click();
  await waitForStorefront(page, "/");
  await revealHeader(page);
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "PRODUCTS", exact: true })
    .click();
  const main = await waitForStorefront(page, "/products");
  const skip = page.getByRole("link", { name: "Skip to content", exact: true });
  await skip.focus();
  await skip.press("Enter");
  await expect(main).toBeFocused();
  await expect(main).toHaveCSS("outline-style", "none");
  await expect(page).toHaveURL(/\/products#main$/);
  await expect(page.locator("[data-transition-stage]")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(main.locator(":focus-visible")).toBeFocused();
});

test("a section destination survives a reduced-motion change during cover", async ({ page }) => {
  await page.goto("/contact");
  await waitForStorefront(page, "/contact");
  const menu = await openPanel(page, "menu");
  await menu.getByRole("link", { name: "ABOUT", exact: true }).click();
  await expect(page.locator('[data-transition-stage="covering"]')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectSection(page, "classics");
  // The same controller must still process later clicks in static mode.
  await revealHeader(page);
  await page.getByRole("link", { name: "CANE home", exact: true }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(3);
});

test("switching to reduced motion finishes an anchor scroll at its requested section", async ({
  page,
}) => {
  await page.goto("/");
  await waitForStorefront(page, "/");
  const menu = await openPanel(page, "menu");
  await menu.getByRole("link", { name: "TAKE AWAY", exact: true }).click();
  await waitForPanelsClosed(page);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectSection(page, "takeAway");
});

test("a reduced-motion 404 handoff preserves its clean section without a second intro", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(missingPath);
  await waitForStorefront(page, missingPath);
  await page.addInitScript(() => {
    const starts: string[] = [];
    Reflect.set(window, "__e2eNavigationIntro", starts);
    new MutationObserver(() => {
      if (document.documentElement?.dataset.initialIntro === "pending") starts.push("pending");
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-initial-intro"],
    });
  });
  const menu = await openPanel(page, "menu");
  await menu.getByRole("link", { name: "ABOUT", exact: true }).click();
  await expectSection(page, "classics");
  expect(await page.evaluate(() => Reflect.get(window, "__e2eNavigationIntro"))).toEqual([]);
  await expect(page.locator("html")).not.toHaveAttribute("data-storefront-scroll-target", /.+/);
});
