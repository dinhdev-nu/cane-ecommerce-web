import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import {
  test,
  expect,
  missingPath,
  openPanel,
  panelCircuit,
  revealHeader,
  revealProductCard,
  routeCircuit,
  seedCart,
  waitForPanelsClosed,
  waitForStorefront,
} from "./helpers/storefront";

test("the intro holds at 94% before the hop while visible images are decoding", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLImageElement.prototype.decode;
    const gate = new Promise<void>((resolve) => {
      document.addEventListener("test:images-ready", () => resolve(), { once: true });
    });
    HTMLImageElement.prototype.decode = function () {
      return this.closest("main") ? gate.then(() => original.call(this)) : original.call(this);
    };
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const intro = page.locator('[data-initial-intro-stage="waiting"]');
  await expect(intro.locator("[data-intro-progress]")).toHaveAttribute("aria-valuenow", "94");
  await expect(intro.getByText("ĐANG PHA VỊ NGON…")).toHaveCSS("opacity", "1");
  await expect(page.locator("[data-cart-trigger]")).toHaveAttribute("inert", "");
  await page.evaluate(() => document.dispatchEvent(new Event("test:images-ready")));
  await waitForStorefront(page, "/");
  await expect(page.locator("[data-cart-trigger]")).not.toHaveAttribute("inert");
  await expect(page.locator("[data-intro-progress]")).toHaveAttribute("aria-valuenow", "100");
});

test("cold intro, route reuse and browser history release the correct page", async ({ page }) => {
  await page.goto("/en");
  await waitForStorefront(page, "/en");
  await routeCircuit(page);
  await page.goBack();
  await waitForStorefront(page, "/en/contact");
  await page.goForward();
  await waitForStorefront(page, "/en");
  await routeCircuit(page);
  await expect(page.locator("main:visible")).toHaveCount(1);
});

test("menu/cart/checkout preserve inert, keyboard access and focus restoration", async ({
  page,
}) => {
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  await seedCart(page);
  await panelCircuit(page);
  await openPanel(page, "cart");
  await expect(page.locator("main:visible")).toHaveAttribute("inert", "");
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
  await expect(page.getByRole("button", { name: /Open cart/ })).toBeFocused();
  const menu = await openPanel(page, "menu");
  await page.keyboard.press("Tab");
  await expect
    .poll(() =>
      page.evaluate(() =>
        Boolean(document.activeElement?.closest("#storefront-menu, [data-overlay-control]")),
      ),
    )
    .toBe(true);
  await menu.getByRole("link", { name: "CONTACT", exact: true }).click();
  await waitForStorefront(page, "/en/contact");
  await waitForPanelsClosed(page);
});

test("touch leaves action controls unfocused and Tab still enters the open panel", async ({
  page,
}, testInfo) => {
  test.skip(!testInfo.project.use.hasTouch, "Requires touch input");
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");

  const card = page.getByRole("article", { name: "Cane Juice · Bottle", exact: true });
  await revealProductCard(card);
  const add = card.getByRole("button", { name: "Add Cane Juice · Bottle to cart" });
  await add.tap();
  await expect(add).not.toBeFocused();
  const cartToggle = page.getByRole("button", { name: "Open cart, 1 items", exact: true });
  await expect(cartToggle).toBeVisible();

  await revealHeader(page);
  const menuToggle = page.getByRole("button", { name: "MENU", exact: true });
  await menuToggle.tap();
  const menu = page.locator("#storefront-menu");
  const title = menu.locator("#menu-title");
  await expect(title).toBeFocused();
  await expect(title).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link", { name: "HOME", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
  await expect(menuToggle).toBeFocused();
  await menuToggle.press("Enter");
  await expect(menu.getByRole("link", { name: "HOME", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);

  await cartToggle.tap();
  const cart = page.locator("#storefront-cart");
  await expect(cart.locator("#cart-title")).toBeFocused();
  await cart.getByRole("button", { name: "CHECKOUT", exact: true }).tap();
  const checkout = page.locator("#storefront-checkout");
  await expect(checkout.locator("#checkout-title")).toBeFocused();
  await expect(checkout.getByRole("button", { name: "Close checkout" })).not.toBeFocused();
});

test("breakpoint and reduced-motion changes clean up active presentations", async ({ page }) => {
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  await openPanel(page, "menu");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
  for (const width of [1024, 1025, 768, 390, 1536]) {
    await page.setViewportSize({ width, height: 844 });
    await waitForStorefront(page, "/en/products");
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openPanel(page, "menu");
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
});

test("reopening a closing panel cancels its exit without releasing the background", async ({
  page,
}) => {
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  const menu = await openPanel(page, "menu");
  await page.getByRole("button", { name: "CLOSE", exact: true }).click();
  await expect(menu).toHaveAttribute("inert", "");
  await expect(menu).toHaveAttribute("open", "");
  await openPanel(page, "menu");
  await expect(menu).not.toHaveAttribute("inert", "");
  await expect(page.locator("main:visible")).toHaveAttribute("inert", "");
  await page.keyboard.press("Escape");
  await waitForPanelsClosed(page);
});

test("a delayed destination stays covered until its route is ready", async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/products\?/, async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto("/en");
    await waitForStorefront(page, "/en");
    await page
      .getByRole("navigation", { name: "Main navigation", exact: true })
      .getByRole("link", { name: "PRODUCTS", exact: true })
      .click();
    await expect(page.locator('[data-transition-stage="waiting"]')).toHaveCount(1);
    await expect(page.locator("html")).toHaveAttribute("data-route-motion-hold", "/en/products");
    release();
    await waitForStorefront(page, "/en/products");
  } finally {
    release();
  }
});

test("switching to reduced motion during cover preserves the requested navigation", async ({
  page,
}) => {
  await page.goto("/en");
  await waitForStorefront(page, "/en");
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "PRODUCTS", exact: true })
    .click();
  await expect(page.locator('[data-transition-stage="covering"]')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await waitForStorefront(page, "/en/products");
});

test("404 document handoff reveals the destination without restarting intro", async ({ page }) => {
  const response = await page.goto(missingPath);
  expect(response?.status()).toBe(404);
  await waitForStorefront(page, missingPath);
  await expect(page.getByRole("heading", { name: "404 — Page not found" })).toBeVisible();
  // Observe destination attributes from parsing onward, not just its final state.
  await page.addInitScript(() => {
    const states: string[] = [];
    Object.assign(window, { __e2eIntroStates: states });
    new MutationObserver(() => {
      if (document.documentElement?.dataset.initialIntro === "pending") states.push("pending");
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-initial-intro"],
    });
  });
  await page.getByRole("link", { name: "VIEW PRODUCTS", exact: true }).click();
  await waitForStorefront(page, "/en/products");
  expect(await page.evaluate(() => Reflect.get(window, "__e2eIntroStates"))).toEqual([]);
  await expect(page.locator("html")).not.toHaveAttribute("data-storefront-handoff", /.+/);
});

test("cold reduced-motion load renders content without requesting intro tracks", async ({
  page,
}) => {
  // The authored selector survives minification; filenames change on every build.
  // Validate the positive control too, so an absent probe cannot produce a pass.
  const chunkDir = path.resolve(".next/static/chunks");
  const introChunks = readdirSync(chunkDir, { recursive: true })
    .filter((name): name is string => typeof name === "string" && name.endsWith(".js"))
    .filter((name) =>
      readFileSync(path.join(chunkDir, name), "utf8").includes("[data-intro-vector]"),
    )
    .map((name) => name.split(path.sep).join("/"));
  expect(introChunks.length).toBeGreaterThan(0);
  const normalScripts = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "script") normalScripts.add(request.url());
  });
  await page.goto("/en/contact");
  await waitForStorefront(page, "/en/contact");
  expect(
    introChunks.every((chunk) =>
      [...normalScripts].some((url) => new URL(url).pathname.endsWith(`/${chunk}`)),
    ),
  ).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const reducedScripts = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "script") reducedScripts.add(request.url());
  });
  await page.reload();
  await waitForStorefront(page, "/en/contact");
  await expect(page.getByLabel("Your email")).toBeVisible();
  expect(
    [...reducedScripts].filter((url) =>
      introChunks.some((chunk) => new URL(url).pathname.endsWith(`/${chunk}`)),
    ),
  ).toEqual([]);
});
