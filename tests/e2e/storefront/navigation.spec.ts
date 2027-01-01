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

test("the menu switches VI and EN on the same product without losing the query or anchor", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const suffix = "?from=menu#product-cane-tea";
  await page.goto("/products" + suffix);
  await waitForStorefront(page, "/products");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("lang", "vi");
  for (const [from, to, path, label] of [
    ["VI", "en", "/en/products", "Switch to English"],
    ["EN", "vi", "/products", "Chuyển sang tiếng Việt"],
  ]) {
    const menu = await openPanel(page, "menu");
    await expect(menu.locator('[aria-current="true"]')).toHaveText(from);
    await menu.getByRole("button", { name: label }).click();
    await waitForStorefront(page, path);
    await expect(html).toHaveAttribute("lang", to);
    await expect(page).toHaveURL(path + suffix);
    await expect(page.locator("main:visible #product-cane-tea")).toBeInViewport();
  }
});

for (const path of ["/contact", "/en/contact"]) {
  test(`contact validation and unsent text follow the menu language on ${path}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await waitForStorefront(page, path);
    const vi = path === "/contact";
    const email = page.locator("#contact-email");
    const message = page.locator("#contact-message");
    const submit = page.locator("main form button[type=submit]");
    const validation = (field: HTMLInputElement | HTMLTextAreaElement) => field.validationMessage;
    await submit.click();
    expect(await email.evaluate(validation)).toBe(
      vi ? "Nhập email của bạn." : "Enter your email address.",
    );
    await email.fill("invalid");
    await submit.click();
    expect(await email.evaluate(validation)).toBe(
      vi ? "Nhập địa chỉ email hợp lệ." : "Enter a valid email address.",
    );
    await email.fill("sample@example.invalid");
    expect(await email.evaluate(validation)).toBe("");
    await submit.click();
    expect(await message.evaluate(validation)).toBe(
      vi ? "Nhập lời nhắn của bạn." : "Enter your message.",
    );
    await message.fill("Draft");
    await submit.click();
    await expect(page.locator("main form [role=status]")).toBeVisible();

    const menu = await openPanel(page, "menu");
    const switcher = menu.getByRole("button", {
      name: vi ? "Switch to English" : "Chuyển sang tiếng Việt",
    });
    const prompts: string[] = [];
    page.on("dialog", async (dialog) => {
      prompts.push(dialog.message());
      await dialog.dismiss();
    });
    await switcher.click();
    expect(prompts).toEqual([expect.stringContaining(vi ? "Đổi ngôn ngữ" : "Switching languages")]);
    await page.keyboard.press("Escape");
    await waitForPanelsClosed(page);
    await expect(message).toHaveValue("Draft");
    await expect(email).toHaveValue("sample@example.invalid");
    await email.clear();
    await message.clear();
    await openPanel(page, "menu");
    await switcher.click();
    await waitForStorefront(page, vi ? "/en/contact" : "/contact");
    expect(prompts).toHaveLength(1);
  });
}

async function expectSection(page: Page, id: string) {
  await waitForStorefront(page, "/en");
  await waitForPanelsClosed(page);
  await expect(page).toHaveURL((url) => url.pathname === "/en" && !url.hash);
  await expect
    .poll(() =>
      page.locator('main[data-page-path="/en"]:visible').evaluate((main, targetId) => {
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
  ["/en/products", "ABOUT", "classics"],
  ["/en/contact", "TAKE AWAY", "takeAway"],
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
    await waitForStorefront(page, "/en");
  });
}

test("Home sections wait for menu exit, and logo/Home return to the top", async ({ page }) => {
  await page.goto("/en");
  await waitForStorefront(page, "/en");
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
  await page.goto("/en");
  await waitForStorefront(page, "/en");
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "PRODUCTS", exact: true })
    .click();
  await expect(page.locator('[data-transition-stage="covering"]')).toHaveCount(1);
  // Send a second activation directly to the link behind the curtain.
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "CONTACT", exact: true })
    .dispatchEvent("click", { button: 0 });
  const cartBlocked = await page.waitForFunction(() => {
    const curtain = document.querySelector('[data-transition-stage="revealing"]');
    if (!curtain || !document.documentElement.dataset.pageEntrance) return;
    const cart = document.querySelector<HTMLElement>("[data-cart-trigger]")!;
    const { x, y, width, height } = cart.getBoundingClientRect();
    const hit = document.elementFromPoint(x + width / 2, y + height / 2);
    cart.click();
    return { covered: curtain.contains(hit) };
  });
  expect(await cartBlocked.jsonValue()).toEqual({ covered: true });
  await waitForStorefront(page, "/en/products");
  await expect(page.locator("[data-cart-trigger]")).toHaveAttribute("aria-expanded", "false");
  await expect(
    page
      .getByRole("navigation", { name: "Main navigation", exact: true })
      .getByRole("link", { name: "PRODUCTS", exact: true }),
  ).toHaveAttribute("href", "/en/products");
});

test("deep links and skip links target the visible page after route reuse", async ({ page }) => {
  await page.goto("/en/products#product-cane-juice-bottle");
  await waitForStorefront(page, "/en/products");
  const product = page.locator("main:visible #product-cane-juice-bottle");
  await expect(product).toBeInViewport();
  await expect(page).toHaveURL(/#product-cane-juice-bottle$/);
  await revealHeader(page);
  await page.getByRole("link", { name: "CANE home", exact: true }).click();
  await waitForStorefront(page, "/en");
  await revealHeader(page);
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "PRODUCTS", exact: true })
    .click();
  const main = await waitForStorefront(page, "/en/products");
  const skip = page.getByRole("link", { name: "Skip to content", exact: true });
  await skip.focus();
  await skip.press("Enter");
  await expect(main).toBeFocused();
  await expect(main).toHaveCSS("outline-style", "none");
  await expect(page).toHaveURL(/\/en\/products#main$/);
  await expect(page.locator("[data-transition-stage]")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(main.locator(":focus-visible")).toBeFocused();
});

test("a section destination survives a reduced-motion change during cover", async ({ page }) => {
  await page.goto("/en/contact");
  await waitForStorefront(page, "/en/contact");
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
  await page.goto("/en");
  await waitForStorefront(page, "/en");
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
