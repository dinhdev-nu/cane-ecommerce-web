import {
  test,
  expect,
  panelCircuit,
  routeCircuit,
  seedCart,
  waitForStorefront,
} from "./helpers/storefront";
import { takeMemorySample, saveMemoryReport } from "./helpers/memory";

for (const scenario of ["panels", "routes"] as const) {
  test(`@memory ${scenario}: live allocations stay bounded after repeated use`, async ({
    page,
    browser,
  }, info) => {
    test.setTimeout(300_000);
    const circuit = scenario === "panels" ? panelCircuit : routeCircuit;
    const batch = scenario === "panels" ? 5 : 3;
    await page.goto(scenario === "panels" ? "/en/products" : "/en");
    await waitForStorefront(page, scenario === "panels" ? "/en/products" : "/en");
    if (scenario === "panels") await seedCart(page);
    // Cache warming is excluded from growth: visit all routes and all panels twice.
    for (let i = 0; i < 2; i++) await circuit(page);
    await page.mouse.move(0, 0);
    const session = await page.context().newCDPSession(page);
    await session.send("HeapProfiler.enable");
    const samples = [];
    try {
      samples.push(await takeMemorySample(page, session, info, 0));
      for (let checkpoint = 1; checkpoint <= 4; checkpoint++) {
        for (let i = 0; i < batch; i++) await circuit(page);
        await page.mouse.move(0, 0);
        samples.push(await takeMemorySample(page, session, info, checkpoint * batch));
      }
      const trend = await saveMemoryReport(info, samples, browser.version());
      // Fail loudly if a GSAP/V8 update makes the shape-based probe inapplicable.
      expect(samples[0].gsap.contexts, "GSAP contexts must be detected").toBeGreaterThan(0);
      expect(samples[0].gsap.contextAnimations).toBeGreaterThan(10);
      expect(samples[0].gsap.scrollTriggers, "ScrollTriggers must be detected").toBeGreaterThan(0);
      // Every route checkpoint ends on the same warmed Home presentation after
      // visiting Our Story. Catch retained controllers at any checkpoint, even
      // if a later collection happens to remove them before the final sample.
      if (scenario === "routes") {
        for (const sample of samples.slice(1)) {
          expect
            .soft(
              sample.gsap.scrollTriggers - samples[0].gsap.scrollTriggers,
              `ScrollTrigger growth after ${sample.cycles} route circuits`,
            )
            .toBeLessThanOrEqual(2);
          expect
            .soft(
              sample.gsap.timelines - samples[0].gsap.timelines,
              `Timeline growth after ${sample.cycles} route circuits`,
            )
            .toBeLessThanOrEqual(2);
        }
      }
      // Structural retention is the sensitive guard; byte budgets allow bounded
      // React/Next caches and V8 noise rather than treating every allocation as a leak.
      expect
        .soft(trend.contextAnimationGrowth, "Completed animations retained by contexts")
        .toBeLessThanOrEqual(12);
      expect.soft(trend.contextGrowth, "Disposed GSAP contexts").toBeLessThanOrEqual(4);
      expect
        .soft(trend.tweenGrowth, "Live tweens, including those outside Context.data")
        .toBeLessThanOrEqual(8);
      expect.soft(trend.timelineGrowth).toBeLessThanOrEqual(2);
      expect.soft(trend.scrollTriggerGrowth).toBeLessThanOrEqual(2);
      expect
        .soft(trend.heapGrowthBytes, "Live JS heap growth after warmup")
        .toBeLessThan(3 * 1024 * 1024);
      expect.soft(trend.heapSlopeBytesPerCycle).toBeLessThan(128 * 1024);
      expect.soft(trend.domNodeGrowth).toBeLessThanOrEqual(200);
      expect.soft(trend.listenerGrowth).toBeLessThanOrEqual(20);
    } finally {
      await session.detach();
    }
  });
}
