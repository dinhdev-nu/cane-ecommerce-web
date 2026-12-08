import { test, expect, waitForStorefront } from "./helpers/storefront";

test("Take Away layers the flight above its rail and scenery, below its wave and destinations", async ({
  page,
  isMobile,
}, info) => {
  test.skip(isMobile, "Desktop artwork has a separate mobile composition");
  await page.goto("/");
  await waitForStorefront(page, "/");
  for (const width of [1025, 1280, 1536, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    const scene = page.locator("#travel-desktop");
    await expect(scene).toBeVisible();
    const layers = await scene.evaluate((root) => {
      const plane = root.querySelector<HTMLElement>(".journey-plane")!;
      const route = root.querySelector("[data-journey-route]")!.parentElement!;
      const wave = root.querySelector('svg[data-wave$="take-away-top-wave.svg"]')!.parentElement!;
      const clouds = [...root.querySelectorAll('img[src*="take-away-cloud"]')];
      const layer = (e: Element) => Number(getComputedStyle(e).zIndex) || 0;
      return {
        plane: layer(plane),
        route: layer(route),
        wave: layer(wave),
        clouds: clouds.map((e) => layer(e.parentElement!)),
        destinations: [...root.querySelectorAll("[data-journey-stop]")].map(layer),
      };
    });
    expect(layers.plane).toBeGreaterThan(layers.route);
    expect(layers.wave).toBeGreaterThan(layers.plane);
    expect(layers.clouds.every((z) => z < layers.plane)).toBe(true);
    expect(layers.destinations.every((z) => z > layers.plane)).toBe(true);
    await expect
      .poll(
        () =>
          scene.evaluate((root) => {
            const route = root.querySelector<SVGPathElement>("[data-journey-route]")!;
            const start = () => route.getPointAtLength(0).matrixTransform(route.getScreenCTM()!);
            const destination = scrollY + start().y - innerHeight / 2 - 30;
            if (Math.abs(scrollY - destination) > 1) scrollTo(0, destination);
            const plane = root.querySelector(".journey-plane")!.getBoundingClientRect();
            const point = start();
            return Math.hypot(
              plane.left + plane.width / 2 - point.x,
              plane.top + plane.height / 2 - point.y,
            );
          }),
        { message: `Initial plane remains on the painted route start at ${width}px` },
      )
      .toBeLessThan(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    if (width === 1536) {
      await scene
        .locator("[data-journey-stop]")
        .nth(3)
        .locator("h3")
        .evaluate((label) => {
          window.scrollBy(0, label.getBoundingClientRect().top - innerHeight * 0.4);
        });
      await expect(scene.locator("[data-journey-stop]").nth(3)).toHaveCSS("opacity", "1");
      const path = info.outputPath("take-away-1536.png");
      await page.screenshot({ path });
      await info.attach("take-away-1536", { path, contentType: "image/png" });

      const group = scene.locator("[data-journey-group]").nth(3);
      await group.hover();
      const box = (await group.boundingBox())!;
      // Cross the edge in one continuous gesture. Trace snapshots between separate
      // moves can introduce a pause, which deliberately cancels the throw velocity.
      await page.mouse.move(box.x + box.width + 24, box.y + box.height / 2, { steps: 12 });
      const displacement = () =>
        group.evaluate((element) => {
          const matrix = new DOMMatrix(getComputedStyle(element).transform);
          return Math.hypot(matrix.e, matrix.f) + Math.abs(matrix.b);
        });
      await expect.poll(displacement).toBeGreaterThan(1);
      await expect.poll(displacement).toBeLessThan(0.1);
    }
  }
  for (const width of [820, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const compact = page.locator("#travel-mobile");
    await expect(compact).toBeVisible();
    const layers = await compact.evaluate((root) => ({
      wave: Number(
        getComputedStyle(root.querySelector('svg[data-wave$="take-away-top-wave.svg"]')!).zIndex,
      ),
      plane: Number(getComputedStyle(root.querySelector("[data-mobile-flight]")!).zIndex),
    }));
    expect(layers.wave, `Compact wave layer at ${width}px`).toBeGreaterThan(layers.plane);
  }
});

test("Story rail enters every photo and keeps its artwork small and upright on large screens", async ({
  page,
  isMobile,
}, info) => {
  test.skip(isMobile, "Compact flight is covered by the story scrolling and reflow cases");
  await page.goto("/story");
  const main = await waitForStorefront(page, "/story");
  for (const width of [1025, 1280, 1536, 1920, 2560]) {
    await page.setViewportSize({ width, height: width > 1920 ? 1440 : 900 });
    const timeline = main.locator("[data-story-path-ready]");
    await expect(timeline).toHaveCount(1);
    await expect
      .poll(
        () =>
          timeline.evaluate((root) => {
            const paths = [...root.querySelectorAll<SVGPathElement>("[data-story-trail] path")];
            const photos = [...root.querySelectorAll<HTMLImageElement>("[data-story-chapter] img")];
            return paths.every((path, index) =>
              [0, 1].every((end) => {
                const point = path.getPointAtLength(path.getTotalLength() * end);
                const screen = new DOMPoint(point.x, point.y).matrixTransform(path.getScreenCTM()!);
                const photo = photos[index + end].getBoundingClientRect();
                return (
                  screen.x > photo.left &&
                  screen.x < photo.right &&
                  screen.y > photo.top &&
                  screen.y < photo.bottom
                );
              }),
            );
          }),
        { message: `Rail enters photos at ${width}px` },
      )
      .toBe(true);

    const chapter = main.locator("[data-story-chapter]").nth(1);
    await chapter.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await expect(chapter.locator("[data-story-card]")).toHaveCSS("opacity", "1");
    await expect
      .poll(() =>
        timeline.evaluate((root) => {
          const photo = root.querySelector("[data-story-chapter] img")!.getBoundingClientRect();
          return [...root.querySelectorAll<HTMLElement>("[data-story-art]")].every((art) => {
            const image = art.querySelector("img")!.getBoundingClientRect();
            return (
              Math.max(image.width, image.height) < photo.width * 0.65 &&
              Math.abs(parseFloat(art.style.getPropertyValue("--story-rotation"))) <= 18
            );
          });
        }),
      )
      .toBe(true);
    await expect(timeline.locator("[data-story-trail] path").first()).toHaveCSS(
      "stroke",
      "rgb(11, 86, 53)",
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    if (width === 1536 || width === 2560) {
      await timeline
        .locator("[data-story-trail] path")
        .nth(1)
        .evaluate((element) => {
          const path = element as SVGPathElement;
          const point = path.getPointAtLength(path.getTotalLength() / 2);
          const screen = new DOMPoint(point.x, point.y).matrixTransform(path.getScreenCTM()!);
          window.scrollBy(0, screen.y - innerHeight * 0.62);
        });
      await expect
        .poll(() =>
          timeline
            .locator("[data-story-art]")
            .nth(1)
            .evaluate((art) => {
              const box = art.getBoundingClientRect();
              return Math.abs(box.top + box.height / 2 - innerHeight * 0.62);
            }),
        )
        .toBeLessThan(3);
      const path = info.outputPath(`story-${width}.png`);
      await page.screenshot({ path });
      await info.attach(`story-${width}`, { path, contentType: "image/png" });
    }
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(main.locator("[data-story-motion]")).toHaveCount(0);
  await expect(main.locator("[data-story-path-ready]")).toHaveCount(1);
  for (const card of await main.locator("[data-story-card]").all()) {
    await expect(card).toHaveCSS("visibility", "visible");
    await expect(card).toHaveCSS("transform", "none");
  }
});

test("Story artwork passes above the compact rail on mobile and tablet", async ({
  page,
  isMobile,
}) => {
  await page.goto("/story");
  const main = await waitForStorefront(page, "/story");
  const sizes = isMobile
    ? [
        { width: 390, height: 844 },
        { width: 844, height: 390 },
      ]
    : [
        { width: 390, height: 844 },
        { width: 820, height: 1180 },
        { width: 1024, height: 768 },
      ];
  for (const size of sizes) {
    await page.setViewportSize(size);
    const timeline = main.locator("[data-story-motion]");
    // WebKit can finish resizing before GSAP has rebuilt the wide media context.
    // Seek only after the compact scene has replaced its desktop geometry.
    await expect(main.locator("[data-story-path-ready]")).toHaveCount(0);
    await expect
      .poll(
        () =>
          timeline.evaluate((root) => {
            const [first, second] = root.querySelectorAll("[data-story-chapter]");
            const gapMiddle =
              (first.getBoundingClientRect().bottom + second.getBoundingClientRect().top) / 2;
            // A deferred resize refresh can restore the previous scroll position.
            // Retry the seek against the current layout before probing its layers.
            const destination = scrollY + gapMiddle - innerHeight * 0.62;
            if (Math.abs(scrollY - destination) > 1) window.scrollTo(0, destination);
            const element = root.querySelector<HTMLElement>("[data-story-art]")!;
            const before = first.getBoundingClientRect();
            const after = second.getBoundingClientRect();
            const box = element.getBoundingClientRect();
            const x = box.left + box.width / 2;
            const y = box.top + box.height / 2;
            // Hit-test the real gap rail, not its z-index in isolation. Decorative
            // artwork normally ignores pointers; enable them only for this probe.
            const previousPointerEvents = element.style.pointerEvents;
            element.style.pointerEvents = "auto";
            try {
              const hit = document.elementFromPoint(x, y);
              return {
                artworkVisible: Number(getComputedStyle(element).opacity) === 1,
                centeredOnRail:
                  Math.abs(x - (before.left + before.width / 2)) < 1 &&
                  Math.abs(y - (before.bottom + after.top) / 2) < 3,
                artworkAboveRail: hit === element || (hit !== null && element.contains(hit)),
              };
            } finally {
              if (previousPointerEvents) element.style.pointerEvents = previousPointerEvents;
              else element.style.removeProperty("pointer-events");
            }
          }),
        { message: `Artwork paints above the compact rail at ${size.width}×${size.height}` },
      )
      .toEqual({ artworkVisible: true, centeredOnRail: true, artworkAboveRail: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
});
