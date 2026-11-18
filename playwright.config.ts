import { defineConfig } from "@playwright/test";
import path from "node:path";

const port = Number(process.env.E2E_PORT ?? 3101);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("E2E_PORT must be a valid TCP port");
const baseURL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${port}`;
const artifacts = process.env.E2E_ARTIFACTS_DIR ?? "output/playwright";

export default defineConfig({
  testDir: "./tests/e2e/storefront",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  outputDir: path.join(artifacts, "test-results"),
  reporter: [
    ["list"],
    ["json", { outputFile: path.join(artifacts, "results.json") }],
    ["html", { outputFolder: path.join(artifacts, "report"), open: "never" }],
  ],
  metadata: { runLabel: process.env.E2E_RUN_LABEL ?? "local", node: process.version },
  use: {
    baseURL,
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
    browserName: "chromium",
    reducedMotion: "no-preference",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },
  projects: [
    {
      name: "admin-desktop",
      timeout: 150_000,
      testDir: "./tests/e2e/admin",
      use: { viewport: { width: 1440, height: 1000 }, channel: "chrome", trace: "off" },
    },
    {
      name: "admin-mobile",
      timeout: 150_000,
      testDir: "./tests/e2e/admin",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        channel: "chrome",
        trace: "off",
      },
    },
    {
      name: "chromium-desktop",
      testIgnore: "**/memory.spec.ts",
      use: { viewport: { width: 1536, height: 900 } },
    },
    {
      name: "chromium-mobile",
      testIgnore: "**/memory.spec.ts",
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
    {
      name: "chromium-memory",
      testMatch: "**/memory.spec.ts",
      // Tracing itself records DOM state; keep it out of retention measurements.
      use: { viewport: { width: 1536, height: 900 }, trace: "off" },
    },
  ],
  // Do not accidentally measure next dev or take over the user's port 3000.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `pnpm exec next start --hostname 127.0.0.1 --port ${port}`,
        url: baseURL,
        reuseExistingServer: false,
        timeout: 60_000,
      },
});
