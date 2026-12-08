import { test, expect, waitForStorefront } from "./helpers/storefront";

test("story titles, photos and copy enter at their own viewport positions", async ({
  page,
  isMobile,
}, info) => {
  test.setTimeout(90_000);
  await page.goto("/story");
  const main = await waitForStorefront(page, "/story");
  const chapters = main.locator("[data-story-chapter]");
  const parts = "[data-story-title], [data-story-photo] img, [data-story-copy]";

  for (const chapter of await chapters.all()) {
    const title = chapter.locator("[data-story-title]");
    const photo = chapter.locator("[data-story-photo] img");
    const copy = chapter.locator("[data-story-copy]");
    await expect(chapter.getByRole("heading", { level: 3 })).toHaveAccessibleName(
      (await title.textContent())!.trim(),
    );
    await expect(photo).toHaveAccessibleName((await photo.getAttribute("alt"))!);
    await expect(copy).toHaveCSS("visibility", "visible");
    const enter = async (selector: string) => {
      await chapter.locator(selector).evaluate((trigger) => {
        scrollTo(0, scrollY + trigger.getBoundingClientRect().top - innerHeight * 0.855);
      });
    };

    await enter("h3");
    await expect(title).toHaveCSS("opacity", "1");
    await expect(photo).toHaveCSS("opacity", "0");
    await expect(copy).toHaveCSS("opacity", "0");

    await enter("[data-story-photo]");
    await expect(photo).toHaveCSS("opacity", "1");
    await expect(copy).toHaveCSS("opacity", "0");

    await enter("p");
    await expect(copy).toHaveCSS("opacity", "1");
    await expect
      .poll(() =>
        chapter.locator(parts).evaluateAll((elements) =>
          elements.every((element) => {
            const matrix = new DOMMatrix(getComputedStyle(element).transform);
            return (
              Math.abs(matrix.a - 1) < 0.001 &&
              Math.abs(matrix.b) < 0.001 &&
              Math.abs(matrix.f) < 0.001
            );
          }),
        ),
      )
      .toBe(true);
  }

  // Completed entrances stay visible when the media context is rebuilt.
  const sizes = isMobile
    ? [
        { width: 844, height: 390 },
        { width: 390, height: 844 },
      ]
    : [
        { width: 1024, height: 768 },
        { width: 1025, height: 768 },
        { width: 3440, height: 1440 },
      ];
  for (const size of sizes) {
    await page.setViewportSize(size);
    const pathReady = main.locator("[data-story-path-ready]");
    await expect(pathReady).toHaveCount(size.width >= 1025 ? 1 : 0);
    for (const part of await chapters.locator(parts).all()) {
      await expect(part).toHaveCSS("opacity", "1");
      await expect(part).toHaveCSS("visibility", "visible");
    }
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(main.locator("[data-story-motion]")).toHaveCount(0);
  for (const part of await chapters.locator(parts).all()) {
    await expect(part).toHaveCSS("visibility", "visible");
    await expect(part).toHaveCSS("transform", "none");
  }
  const screenshot = info.outputPath("story-completed.png");
  await main.locator("[data-story-trail]").locator("..").screenshot({ path: screenshot });
  await info.attach("story-completed", { path: screenshot, contentType: "image/png" });
});
