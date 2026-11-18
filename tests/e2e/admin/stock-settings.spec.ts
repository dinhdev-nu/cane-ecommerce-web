import { test, expect } from "@playwright/test";
import { login } from "./helpers";
test.skip(
  !process.env.E2E_ADMIN_INPUTS || !process.env.E2E_REAL_API,
  "Owned local API + fixture staff required.",
);
test("real stock restock writes a new ledger and exposes its audit IDs", async ({ page }) => {
  await login(page);
  const sku = process.env.E2E_ADMIN_SKU ?? "cane-candy";
  const read = async () =>
    (await (await page.request.get("/api/v1/admin/skus")).json()).items.find(
      (item: { sku: string }) => item.sku === sku,
    );
  const before = await read();
  await page.getByRole("link", { name: "Kho & giá", exact: true }).click();
  await page.getByRole("button", { name: "Nhập / điều chỉnh", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("combobox", { name: "Sản phẩm", exact: true }).selectOption(sku);
  await dialog.getByLabel("Số lượng nhập thêm", { exact: true }).fill("50");
  const note = `WP06 MOCK restock ${crypto.randomUUID()}`;
  await dialog.getByLabel("Lý do bắt buộc", { exact: true }).fill(note);
  const responsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith("/admin/stock-adjustments") && response.request().method() === "POST",
  );
  await dialog.getByRole("button", { name: "Ghi nhận điều chỉnh", exact: true }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(200);
  expect(response.request().headers()["idempotency-key"]).toBeTruthy();
  await expect.poll(async () => (await read()).stockQty).toBe(before.stockQty + 50);
  await page.getByRole("button", { name: "Lịch sử biến động", exact: true }).click();
  const ledger = await (
    await page.request.get(`/api/v1/admin/stock-movements?sku=${sku}&reason=restock&pageSize=100`)
  ).json();
  const movement = ledger.items.find((item: { note: string }) => item.note === note);
  expect(movement.delta).toBe(50);
  expect(movement.orderId).toBeNull();
  expect(movement.eventId).toBeTruthy();
});
test("real settings saves changed group keys only, reads back, then restores local threshold", async ({
  page,
}) => {
  await login(page);
  const read = async () => (await (await page.request.get("/api/v1/admin/settings")).json()).values;
  const before = await read();
  await page.getByRole("link", { name: "Cài đặt", exact: true }).click();
  await page.getByRole("button", { name: /Ngưỡng vận hành/ }).click();
  const field = page.getByLabel("Sắp hết khi dưới (sản phẩm)", { exact: true });
  const changed = before.low_stock_threshold + 1;
  try {
    await field.fill(String(changed));
    const saved = page.waitForResponse(
      (response) =>
        response.url().endsWith("/admin/settings") && response.request().method() === "PUT",
    );
    await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
    const response = await saved;
    expect(response.status()).toBe(200);
    expect(response.request().postDataJSON()).toEqual({ values: { low_stock_threshold: changed } });
    await expect(
      page.getByText("Đã lưu và đọc lại cấu hình. Hiệu lực từng khóa được ghi dưới đây."),
    ).toBeVisible();
    const after = await read();
    expect(after).toEqual({ ...before, low_stock_threshold: changed });
  } finally {
    await field.fill(String(before.low_stock_threshold));
    await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
    await expect.poll(read).toEqual(before);
  }
});
