import { writeFileSync, readFileSync, unlinkSync } from "node:fs";
import { type CDPSession, type Page, type TestInfo } from "@playwright/test";
import { summarizeGsapHeap, type GsapHeapSummary } from "./heap-snapshot";

export type MemorySample = {
  cycles: number;
  heapUsedBytes: number;
  embedderHeapUsedBytes: number | null;
  backingStorageBytes: number | null;
  documents: number;
  domNodes: number;
  eventListeners: number;
  gsap: GsapHeapSummary;
};

export async function takeMemorySample(
  page: Page,
  session: CDPSession,
  info: TestInfo,
  cycles: number,
): Promise<MemorySample> {
  // Only at measurement checkpoints: finite entrances need to finish first.
  // Continuous motion stays enabled, exactly as in the production storefront.
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForTimeout(1_600);
  await session.send("Runtime.discardConsoleEntries");
  await session.send("HeapProfiler.collectGarbage");
  await session.send("HeapProfiler.collectGarbage");
  const usage = await session.send("Runtime.getHeapUsage");
  const dom = await session.send("Memory.getDOMCounters");
  const chunks: string[] = [];
  const collect = ({ chunk }: { chunk: string }) => chunks.push(chunk);
  session.on("HeapProfiler.addHeapSnapshotChunk", collect);
  const snapshotPath = info.outputPath(`heap-${cycles}.heapsnapshot`);
  try {
    await session.send("HeapProfiler.takeHeapSnapshot", { reportProgress: false });
    writeFileSync(snapshotPath, chunks.join(""));
  } finally {
    session.off("HeapProfiler.addHeapSnapshotChunk", collect);
  }
  const gsap = summarizeGsapHeap(JSON.parse(readFileSync(snapshotPath, "utf8")));
  await info.attach(`heap-${cycles}`, { path: snapshotPath, contentType: "application/json" });
  // Playwright copies attachments; keep that canonical copy, not two large heaps.
  unlinkSync(snapshotPath);
  console.log(
    `[${info.title}] cycles=${cycles}, heap=${usage.usedSize}, contextAnimations=${gsap.contextAnimations}, listeners=${dom.jsEventListeners}`,
  );
  return {
    cycles,
    heapUsedBytes: usage.usedSize,
    embedderHeapUsedBytes: usage.embedderHeapUsedSize ?? null,
    backingStorageBytes: usage.backingStorageSize ?? null,
    documents: dom.documents,
    domNodes: dom.nodes,
    eventListeners: dom.jsEventListeners,
    gsap,
  };
}

export function memoryTrend(samples: MemorySample[]) {
  const first = samples[0];
  const last = samples.at(-1)!;
  const meanX = samples.reduce((sum, value) => sum + value.cycles, 0) / samples.length;
  const meanY = samples.reduce((sum, value) => sum + value.heapUsedBytes, 0) / samples.length;
  const slope =
    samples.reduce(
      (sum, value) => sum + (value.cycles - meanX) * (value.heapUsedBytes - meanY),
      0,
    ) / samples.reduce((sum, value) => sum + (value.cycles - meanX) ** 2, 0);
  return {
    heapGrowthBytes: last.heapUsedBytes - first.heapUsedBytes,
    heapSlopeBytesPerCycle: Math.round(slope),
    contextAnimationGrowth: last.gsap.contextAnimations - first.gsap.contextAnimations,
    contextGrowth: last.gsap.contexts - first.gsap.contexts,
    tweenGrowth: last.gsap.tweens - first.gsap.tweens,
    timelineGrowth: last.gsap.timelines - first.gsap.timelines,
    scrollTriggerGrowth: last.gsap.scrollTriggers - first.gsap.scrollTriggers,
    domNodeGrowth: last.domNodes - first.domNodes,
    listenerGrowth: last.eventListeners - first.eventListeners,
  };
}

export async function saveMemoryReport(info: TestInfo, samples: MemorySample[], browser: string) {
  const trend = memoryTrend(samples);
  const report = {
    title: info.title,
    run: info.config.metadata,
    browser,
    viewport: info.project.use.viewport,
    collectedAt: new Date().toISOString(),
    method:
      "Production, warmed route/panel caches, real-duration motion, two forced GCs per checkpoint; no app probes or retained JSHandles",
    limits:
      "JS heap + DOM counters; excludes total OS/tab RSS, GPU and decoded image memory. Regression budgets are not a universal leak detector.",
    samples,
    trend,
  };
  const reportPath = info.outputPath("memory.json");
  writeFileSync(reportPath, JSON.stringify(report, null, 2));
  await info.attach("memory", { path: reportPath, contentType: "application/json" });
  console.log(`${info.title}: ${JSON.stringify(trend)}`);
  return trend;
}
