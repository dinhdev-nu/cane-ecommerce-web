import type { Page } from "@playwright/test";
import { test, expect, waitForStorefront } from "./helpers/storefront";

async function journey(page: Page) {
  const wide = await page.locator("#travel-desktop").isVisible();
  const section = page.locator(wide ? "#travel-desktop" : "#travel-mobile");
  const stops = section.locator(wide ? "[data-journey-stop]" : "[data-mobile-journey-stop]");
  return { section, stops };
}

for (const { speed, short } of [
  { speed: 300, short: false },
  { speed: 900, short: false },
  { speed: 1500, short: false },
  { speed: 1500, short: true },
]) {
  test(`destinations remain readable while scrolling at ${speed}px/s${short ? " in a short viewport" : ""}`, async ({
    page,
    isMobile,
  }, info) => {
    if (short)
      await page.setViewportSize(
        isMobile ? { width: 844, height: 390 } : { width: 1280, height: 720 },
      );
    await page.goto("/");
    await waitForStorefront(page, "/");
    const { section, stops } = await journey(page);
    await section.evaluate((element) => {
      window.scrollTo(0, element.getBoundingClientRect().top + scrollY - innerHeight);
    });
    await expect
      .poll(() =>
        stops.evaluateAll((elements) => elements.every((e) => +getComputedStyle(e).opacity === 0)),
      )
      .toBe(true);

    // Observe the rendered result during continuous scrolling, including popup easing.
    const readings = await section.evaluate(
      (element, pixelsPerSecond) =>
        new Promise<{ name: string; labelTop: number; viewportHeight: number }[]>((resolve) => {
          const targets = [
            ...element.querySelectorAll<HTMLElement>(
              "[data-journey-stop], [data-mobile-journey-stop]",
            ),
          ];
          const labels = targets.map((target) => target.querySelector("h3")!);
          const results = new Map<
            number,
            { name: string; labelTop: number; viewportHeight: number }
          >();
          const origin = scrollY;
          const start = performance.now();
          const duration = ((element.clientHeight + innerHeight * 2) / pixelsPerSecond) * 1000;
          const frame = (time: number) => {
            const elapsed = time - start;
            window.scrollTo(0, origin + (elapsed * pixelsPerSecond) / 1000);
            targets.forEach((target, index) => {
              if (results.has(index) || +getComputedStyle(target).opacity < 0.9) return;
              results.set(index, {
                name: labels[index].textContent!.trim(),
                labelTop: labels[index].getBoundingClientRect().top,
                viewportHeight: innerHeight,
              });
            });
            if (results.size === targets.length || elapsed >= duration)
              resolve([...results.values()]);
            else requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        }),
      speed,
    );
    await info.attach("destination-readability", {
      body: JSON.stringify(readings, null, 2),
      contentType: "application/json",
    });
    expect(readings).toHaveLength(7);
    for (const reading of readings) {
      expect(reading.labelTop, reading.name).toBeGreaterThan(reading.viewportHeight * 0.2);
      expect(reading.labelTop, reading.name).toBeLessThan(
        reading.viewportHeight * (short ? 0.65 : 0.55),
      );
    }
  });
}

test("journey reveals survive reverse scroll, reflow and reduced-motion changes", async ({
  page,
  isMobile,
}, info) => {
  await page.goto("/");
  await waitForStorefront(page, "/");
  const sizes = isMobile
    ? [
        { width: 390, height: 844 },
        { width: 844, height: 390 },
        { width: 800, height: 360 },
        { width: 1024, height: 1366 },
      ]
    : [
        { width: 1536, height: 900 },
        { width: 1024, height: 844 },
        { width: 1025, height: 844 },
        { width: 1366, height: 1024 },
      ];

  for (const size of sizes) {
    await page.setViewportSize(size);
    const { section, stops } = await journey(page);
    await section.evaluate((element) => {
      window.scrollTo(0, element.getBoundingClientRect().top + scrollY - innerHeight);
    });
    await expect(stops.first()).toHaveCSS("opacity", "0");
    await stops.first().evaluate((element) => {
      window.scrollTo(0, element.getBoundingClientRect().top + scrollY - innerHeight * 0.4);
    });
    await expect(stops.first()).toHaveCSS("opacity", "1");
    await info.attach(`journey-${size.width}x${size.height}`, {
      body: await page.screenshot(),
      contentType: "image/png",
    });
    // Resize during this scene, then retrace it: animation transforms must not move the trigger.
    await page.setViewportSize({ ...size, height: size.height + 1 });
    await expect(stops.first()).toHaveCSS("opacity", "1");
    await section.evaluate((element) => {
      window.scrollTo(0, element.getBoundingClientRect().top + scrollY - innerHeight);
    });
    await expect(stops.first()).toHaveCSS("opacity", "0");
  }

  const { stops } = await journey(page);
  const scrollBeforePreference = await page.evaluate(() => scrollY);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scrollBeforePreference, 0);
  await expect
    .poll(() =>
      stops.evaluateAll((elements) =>
        elements.every((e) => {
          const style = getComputedStyle(e);
          return (
            style.opacity === "1" && style.visibility === "visible" && style.transform === "none"
          );
        }),
      ),
    )
    .toBe(true);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scrollBeforePreference, 0);
  await expect(stops.first()).toHaveCSS("opacity", "0");
});
