import {
  expect,
  openPanel,
  seedCart,
  test,
  waitForPanelsClosed,
  waitForStorefront,
} from "./helpers/storefront";

test("Our Story opens directly and keeps its chapters readable across storefront layouts", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const response = await page.goto("/en/story");
  expect(response?.status()).toBe(200);
  const main = await waitForStorefront(page, "/en/story");
  await expect(page).toHaveTitle("Our Story | CANE");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/story$/);
  await expect(main.getByRole("heading", { level: 1 })).toHaveText(/Rooted in\s*Goodness/i);

  const kicker = main.getByText("Our Story", { exact: true });
  await expect(kicker).toHaveCSS("align-items", "baseline");
  await expect(kicker).toHaveCSS("rotate", "5deg");
  await expect(kicker).toHaveCSS("-webkit-text-stroke-color", "rgb(246, 235, 214)");
  const joy = main.getByRole("region", { name: /from cane to joy/i });
  await expect(joy.getByRole("heading")).toHaveCSS("-webkit-text-stroke-width", "0px");
  await expect(joy.locator("[data-story-mascot]")).toHaveCount(2);
  await expect(joy.locator('[data-story-mascot="juice"] [data-sticker-front] img')).toHaveAttribute(
    "src",
    /contact-juice/,
  );
  await expect(joy.locator('[data-story-mascot="cane"] [data-sticker-front] img')).toHaveAttribute(
    "src",
    /contact-sugarcane/,
  );
  const ratio = await joy.getByRole("img", { name: /a farmer gathering/i }).evaluate((image) => {
    const { width, height } = image.getBoundingClientRect();
    return width / height;
  });
  expect(ratio).toBeLessThan(0.9);

  const chapters = main.getByRole("region", { name: /how cane takes root/i });
  await expect(chapters.getByRole("heading", { level: 3 })).toHaveText([
    "Something Familiar",
    "A Different View",
    "Finding CANE",
    "The People Behind",
    "The Story Goes On",
  ]);
  const photos = chapters.getByRole("img");
  await expect(photos).toHaveCount(5);
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
  }
  const widths = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  expect(widths[0]).toBeLessThanOrEqual(widths[1]);

  const skip = page.getByRole("link", { name: "Skip to content" });
  await skip.focus();
  await skip.press("Enter");
  await expect(main).toBeFocused();
  await page.keyboard.press("Tab");
  const firstShopLink = main
    .getByRole("region", { name: /from cane to joy/i })
    .getByRole("link", { name: "SHOP NOW" });
  await expect(firstShopLink).toBeFocused();
  await firstShopLink.press("Enter");
  await waitForStorefront(page, "/en/products");
  await page.goBack();
  await waitForStorefront(page, "/en/story");
  await main.locator("#taste").getByRole("link", { name: "SHOP NOW" }).click();
  await waitForStorefront(page, "/en/products");
});

test("the storefront menu remains readable when revealed over the green story section", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/story");
  const main = await waitForStorefront(page, "/en/story");
  const joy = main.getByRole("region", { name: /from cane to joy/i });
  const header = page.getByRole("banner");
  const menu = header.getByRole("button", { name: "MENU", exact: true });

  await joy.evaluate((section) => {
    window.scrollTo(0, window.scrollY + section.getBoundingClientRect().top + 120);
  });
  await expect(header).toHaveAttribute("data-hidden", "true");
  await page.evaluate(() => window.scrollBy(0, -32));
  await expect(header).toHaveAttribute("data-hidden", "false");
  await expect(menu).toHaveCSS("background-color", "rgb(246, 235, 214)");

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(header).toHaveAttribute("data-on-dark", "false");
});

test("the story trail follows scrolling in both directions and respects reduced motion", async ({
  page,
}) => {
  await page.goto("/en/story");
  const main = await waitForStorefront(page, "/en/story");
  const timeline = main.locator("[data-story-motion]");
  const art = main.locator("[data-story-art]").first();
  const wide = await page.evaluate(() => matchMedia("(min-width: 64.0625rem)").matches);
  const scrollAlongTrail = (progress: number) =>
    timeline.evaluate((element, progress) => {
      const wide = matchMedia("(min-width: 64.0625rem)").matches;
      const [first, second] = element.querySelectorAll("[data-story-chapter]");
      const segment = element.querySelector("[data-story-trail] path")!.getBoundingClientRect();
      const from = wide ? segment.top : first.getBoundingClientRect().bottom;
      const to = wide ? segment.bottom : second.getBoundingClientRect().top;
      window.scrollTo({
        top: Math.round(scrollY + from + (to - from) * progress - innerHeight * 0.62),
        behavior: "instant",
      });
    }, progress);
  const artPosition = () =>
    art.evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 + scrollY };
    });
  const distance = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.hypot(a.x - b.x, a.y - b.y);
  const settledArtPosition = async () => {
    if (wide) {
      await expect
        .poll(() =>
          art.evaluate((element) => {
            const path =
              element.parentElement!.querySelector<SVGPathElement>("[data-story-trail] path")!;
            const matrix = path.getScreenCTM()!;
            const length = path.getTotalLength();
            const from = path.getPointAtLength(0).matrixTransform(matrix);
            const to = path.getPointAtLength(length).matrixTransform(matrix);
            const progress = Math.max(
              0,
              Math.min(1, (innerHeight * 0.62 - from.y) / (to.y - from.y)),
            );
            const expected = path.getPointAtLength(length * progress).matrixTransform(matrix);
            const bounds = element.getBoundingClientRect();
            return Math.hypot(
              bounds.x + bounds.width / 2 - expected.x,
              bounds.y + bounds.height / 2 - expected.y,
            );
          }),
        )
        .toBeLessThan(8);
    }
    // A scrubbed tween can still be moving after it becomes visible or crosses 12px.
    let previous = await artPosition();
    let stableSamples = 0;
    await expect
      .poll(
        async () => {
          const current = await artPosition();
          stableSamples = distance(previous, current) <= 0.5 ? stableSamples + 1 : 0;
          previous = current;
          return stableSamples;
        },
        { intervals: [100] },
      )
      .toBeGreaterThanOrEqual(3);
    return artPosition();
  };

  const chapter = main.locator("[data-story-chapter]").first();
  const card = chapter.locator("[data-story-card]");
  await chapter.evaluate((element) => {
    const { top, height } = element.getBoundingClientRect();
    window.scrollTo({ top: scrollY + top + height / 2 - innerHeight * 0.62, behavior: "instant" });
  });
  await expect
    .poll(() => card.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).a))
    .toBeGreaterThan(1.02);
  if (await page.evaluate(() => matchMedia("(pointer: coarse)").matches)) {
    await expect(card.locator(":scope > div")).toHaveCSS("scale", "none");
  } else {
    const hover = card.locator(":scope > div");
    await chapter.getByRole("img").hover();
    await expect(hover).toHaveCSS("scale", "1.025");
    await page.mouse.move(3, 4);
    await expect(hover).toHaveCSS("scale", "none");
  }

  await scrollAlongTrail(0.28);
  await expect
    .poll(() => art.evaluate((element) => Number(getComputedStyle(element).opacity)))
    .toBe(1);
  const start = await settledArtPosition();
  await scrollAlongTrail(0.68);
  await expect.poll(async () => distance(await artPosition(), start)).toBeGreaterThan(12);
  const end = await settledArtPosition();
  expect(distance(end, start)).toBeGreaterThan(12);
  await expect(art.locator("img")).not.toHaveCSS("rotate", "none");
  if (wide) {
    expect(Math.abs(end.x - start.x)).toBeGreaterThan(20);
  } else {
    expect(Math.abs(end.x - (await page.evaluate(() => innerWidth / 2)))).toBeLessThan(2);
  }
  await scrollAlongTrail(0.28);
  await expect.poll(async () => distance(end, await artPosition())).toBeGreaterThan(12);
  const returned = await settledArtPosition();
  expect(distance(returned, start)).toBeLessThan(3);
  expect(distance(returned, end)).toBeGreaterThan(12);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(timeline).toHaveCount(0);
  await expect(card).toHaveCSS("transform", "none");
  await expect
    .poll(() =>
      art.evaluate((element) => [
        element.style.translate,
        element.style.opacity,
        element.style.getPropertyValue("--story-rotation"),
      ]),
    )
    .toEqual(["", "", ""]);
  await expect(main.getByRole("heading", { level: 3 })).toHaveCount(5);
});

test("menu and footer open Our Story and old Pure Goodness links still work", async ({ page }) => {
  await page.goto("/en/products");
  await waitForStorefront(page, "/en/products");
  await seedCart(page);
  const documentStarted = await page.evaluate(() => performance.timeOrigin);
  const menu = await openPanel(page, "menu");
  const storyLink = menu.getByRole("link", { name: "OUR STORY", exact: true });
  await storyLink.focus();
  await storyLink.press("Enter");
  await expect(page.locator('[data-transition-stage="covering"]')).toHaveCount(1);
  await waitForStorefront(page, "/en/story");
  await waitForPanelsClosed(page);
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(documentStarted);
  await expect(page.getByRole("button", { name: "Open cart, 1 items", exact: true })).toBeVisible();

  await page.goBack();
  await waitForStorefront(page, "/en/products");
  await page.getByRole("contentinfo").getByRole("link", { name: "STORY", exact: true }).click();
  await waitForStorefront(page, "/en/story");
  await page.goto("/en#pure");
  const home = await waitForStorefront(page, "/en");
  await expect(page).toHaveURL(/\/en#pure$/);
  await expect(home.locator("#pure")).toBeInViewport();
});

test("story artwork keeps the correct scroll position through live responsive changes", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  await page.goto("/en/story");
  const main = await waitForStorefront(page, "/en/story");
  const widths = testInfo.project.use.hasTouch
    ? [390, 844, 390]
    : [1536, 1200, 1025, 1024, 820, 768, 576, 430, 390, 360, 320, 1920];
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    await waitForStorefront(page, "/en/story");
    const timeline = main.locator("[data-story-motion]");
    await timeline.evaluate((root) => {
      const box = root.getBoundingClientRect();
      scrollTo(0, scrollY + box.top + box.height * 0.39 - innerHeight * 0.62);
    });
    await expect
      .poll(
        () =>
          timeline.evaluate((root) => {
            const bounds = root.getBoundingClientRect();
            const position = innerHeight * 0.62 - bounds.top;
            const wide = matchMedia("(min-width: 64.0625rem)").matches;
            const chapters = [...root.querySelectorAll<HTMLElement>("[data-story-chapter]")];
            return Math.max(
              ...[...root.querySelectorAll<HTMLElement>("[data-story-art]")].map((art, index) => {
                const box = art.getBoundingClientRect();
                let expected: { x: number; y: number };
                if (wide) {
                  const path =
                    root.querySelectorAll<SVGPathElement>("[data-story-trail] path")[index];
                  const matrix = path.getScreenCTM()!;
                  const start = path.getPointAtLength(0).matrixTransform(matrix).y - bounds.top;
                  const end =
                    path.getPointAtLength(path.getTotalLength()).matrixTransform(matrix).y -
                    bounds.top;
                  const progress = Math.max(0, Math.min(1, (position - start) / (end - start)));
                  expected = path
                    .getPointAtLength(path.getTotalLength() * progress)
                    .matrixTransform(matrix);
                } else {
                  const start = chapters[index].getBoundingClientRect().bottom;
                  const end = chapters[index + 1].getBoundingClientRect().top;
                  expected = {
                    x: bounds.x + bounds.width / 2,
                    y: Math.max(start, Math.min(end, box.y + box.height / 2)),
                  };
                }
                return Math.hypot(
                  box.x + box.width / 2 - expected.x,
                  box.y + box.height / 2 - expected.y,
                );
              }),
            );
          }),
        { message: `Artwork position after resizing to ${width}px` },
      )
      .toBeLessThan(8);
    const first = main.locator("[data-story-card]").first();
    await expect(first).toHaveCSS("opacity", "1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    if (width < 600) {
      const size = await main
        .getByRole("heading", { level: 3 })
        .first()
        .evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
      expect(size).toBeLessThan(width * 0.06);
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(main.locator("[data-story-motion]")).toHaveCount(0);
  for (const card of await main.locator("[data-story-card]").all()) {
    await expect(card).toHaveCSS("transform", "none");
    await expect(card).toHaveCSS("visibility", "visible");
  }
});

test("delayed story photos keep the timeline geometry stable", async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/_next/image?**", async (route) => {
    const source = new URL(route.request().url()).searchParams.get("url") ?? "";
    if (
      /our-story\/(sun-grown-cane|cut-purple-cane|cane-tasting|packing-cane-tea|sharing-cane)/.test(
        source,
      )
    )
      await gate;
    await route.continue();
  });
  try {
    await page.goto("/en/story");
    const main = await waitForStorefront(page, "/en/story");
    const photos = main.locator("[data-story-chapter] img");
    for (const photo of await photos.all()) {
      const bounds = await photo.boundingBox();
      expect(bounds!.height).toBeGreaterThan(bounds!.width * 0.6);
    }
    const timeline = main.locator("[data-story-motion]");
    const before = (await timeline.boundingBox())!.height;
    await main
      .locator("[data-story-chapter]")
      .first()
      .evaluate((e) => e.scrollIntoView({ block: "center" }));
    release();
    await expect
      .poll(() =>
        photos
          .first()
          .evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
      )
      .toBe(true);
    expect(Math.abs((await timeline.boundingBox())!.height - before)).toBeLessThan(1);
  } finally {
    release();
  }
});
