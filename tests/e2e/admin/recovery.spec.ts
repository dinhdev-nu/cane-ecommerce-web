import { createHash } from "node:crypto";
import { test, expect } from "@playwright/test";
import { login, placeOrder, openOrder, currentOrder } from "./helpers";
test.skip(
  !process.env.E2E_ADMIN_INPUTS || !process.env.E2E_REAL_API,
  "Owned local API and fixture staff required.",
);
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
test("response loss after real commit retries exactly once with the same intent", async ({
  page,
}) => {
  await login(page);
  const placed = await placeOrder(page.request, "pickup", "cod");
  await openOrder(page, placed.order.orderNumber);
  const seen: { key: string; body: string }[] = [];
  await page.route("**/api/v1/admin/orders/*/prepare", async (route) => {
    seen.push({
      key: hash(route.request().headers()["idempotency-key"]),
      body: hash(route.request().postData()!),
    });
    if (seen.length === 1) {
      const response = await route.fetch();
      expect(response.status()).toBe(200);
      await route.abort("timedout");
    } else await route.continue();
  });
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Bắt đầu chuẩn bị", exact: true })
    .click();
  await page.getByRole("dialog").getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(
    page.getByText("Kết quả chưa rõ. Thử lại sẽ dùng đúng yêu cầu và mã thao tác cũ.", {
      exact: true,
    }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: "Bắt đầu chuẩn bị", exact: true }),
  ).toBeVisible();
  expect((await currentOrder(page.request, placed.order.orderNumber)).order.status).toBe(
    "preparing",
  );
  await page.getByRole("button", { name: "Kiểm tra / thử lại cùng thao tác", exact: true }).click();
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: placed.order.orderNumber, exact: true }),
  ).toBeVisible();
  expect(seen).toHaveLength(2);
  expect(seen[1]).toEqual(seen[0]);
  const detail = await currentOrder(page.request, placed.order.orderNumber);
  expect(
    detail.timeline.filter((event: { toStatus: string }) => event.toStatus === "preparing"),
  ).toHaveLength(1);
});
test("simulated stock conflict requires readback and never silently changes expected quantity", async ({
  page,
}) => {
  await login(page);
  let quantity = 100;
  let firstSku = "";
  const writes: { expectedStockQty: number; value: number }[] = [];
  await page.route("**/api/v1/admin/skus", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    firstSku = body.items[0].sku;
    body.items[0].stockQty = quantity;
    await route.fulfill({ response, json: body });
  });
  await page.route("**/api/v1/admin/stock-adjustments", async (route) => {
    writes.push(route.request().postDataJSON());
    await route.fulfill({
      status: 409,
      json: { error: { code: "STOCK_CONFLICT", current: { stockQty: 987 } } },
    });
  });
  await page.getByRole("link", { name: "Kho & giá", exact: true }).click();
  await page.getByRole("button", { name: "Nhập / điều chỉnh", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Đặt số còn bán được", exact: true }).click();
  await dialog.getByLabel("Số còn bán được sau kiểm kê", { exact: true }).fill("10");
  await dialog.getByLabel("Lý do bắt buộc", { exact: true }).fill("WP06 MOCK conflict");
  quantity = 95;
  const refreshed = page.waitForResponse((response) =>
    response.url().endsWith("/api/v1/admin/skus"),
  );
  await page.evaluate(() => window.dispatchEvent(new Event("visibilitychange")));
  await refreshed;
  await expect(
    page.getByRole("row").filter({ hasText: firstSku }).locator("td").nth(2),
  ).toContainText("95");
  await dialog.getByRole("button", { name: "Ghi nhận điều chỉnh", exact: true }).click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0]).toMatchObject({ expectedStockQty: 100, value: 10 });
  await expect(
    dialog.getByRole("button", { name: "Ghi nhận điều chỉnh", exact: true }),
  ).toBeDisabled();
  expect(writes).toHaveLength(1);
  await dialog.getByRole("button", { name: "Tải lại để quyết định", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(writes).toHaveLength(1);
  await page.getByRole("button", { name: "Nhập / điều chỉnh", exact: true }).click();
  await expect(page.getByRole("dialog").locator(".admin-summary")).toContainText("95");
});
test("simulated live permission change clears private form and does not replay a write", async ({
  page,
}) => {
  await login(page);
  let changed = false,
    writes = 0;
  await page.route("**/api/v1/admin/me", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    if (changed) {
      body.user.role = "operator";
      body.permissions.canConfirmBank = false;
    }
    await route.fulfill({ response, json: body });
  });
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("stock-adjustments")) writes++;
  });
  await page.getByRole("link", { name: "Kho & giá", exact: true }).click();
  await page.getByRole("button", { name: "Nhập / điều chỉnh", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  changed = true;
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Nhập / điều chỉnh", exact: true })).toHaveCount(0);
  expect(writes).toBe(0);
});
test("dirty settings, keyboard help and narrow reflow retain a usable path", async ({ page }) => {
  await login(page);
  await page.getByRole("link", { name: "Cài đặt", exact: true }).click();
  await page.getByRole("button", { name: /Ngưỡng vận hành/ }).click();
  const field = page.getByLabel("Sắp hết khi dưới (sản phẩm)", { exact: true });
  await field.fill(String(Number(await field.inputValue()) + 1));
  await page.getByRole("link", { name: "Đơn hàng", exact: true }).click();
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: "Bỏ thay đổi chưa lưu?", exact: true }),
  ).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Quay lại", exact: true }).click();
  const help = page.getByRole("button", { name: "Hướng dẫn nhanh", exact: true });
  await help.click();
  await expect(help).toHaveAttribute("aria-expanded", "true");
  await expect(
    page
      .getByRole("group")
      .filter({ has: help })
      .getByText("Lưu riêng từng nhóm, kiểm hiệu lực từng khóa. Đơn cũ giữ snapshot lúc đặt.", {
        exact: true,
      }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(help).toHaveAttribute("aria-expanded", "false");
  await expect(help).toBeFocused();
  await page.setViewportSize({ width: 720, height: 500 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({
    path: `${process.env.E2E_ARTIFACTS_DIR}/settings-narrow-${test.info().project.name}.png`,
    fullPage: true,
  });
});
