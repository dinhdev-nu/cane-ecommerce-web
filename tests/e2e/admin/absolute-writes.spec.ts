import { test, expect } from "@playwright/test";
import { login } from "./helpers";
test.skip(
  !process.env.E2E_ADMIN_INPUTS || !process.env.E2E_REAL_API,
  "Owned local API and fixture staff required.",
);

test("lost settings response requires readback comparison before another absolute write", async ({
  page,
}) => {
  await login(page);
  const read = async () => (await (await page.request.get("/api/v1/admin/settings")).json()).values;
  const before = await read();
  let writes = 0;
  await page.route("**/api/v1/admin/settings", async (route) => {
    if (route.request().method() !== "PUT") return route.continue();
    writes++;
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    if (writes === 1) await route.abort("failed");
    else await route.fulfill({ response });
  });
  await page.getByRole("link", { name: "Cài đặt", exact: true }).click();
  await page.getByRole("button", { name: /Ngưỡng vận hành/ }).click();
  const field = page.getByRole("spinbutton", { name: "Sắp hết khi dưới (sản phẩm)", exact: true });
  const save = page.getByRole("button", { name: "Lưu thay đổi", exact: true });
  const readback = page.getByRole("button", {
    name: "Đọc lại và so sánh cấu hình hiện tại",
    exact: true,
  });
  try {
    await field.fill(String(before.low_stock_threshold + 1));
    await save.click();
    await expect(readback).toBeVisible();
    await expect(save).toBeDisabled();
    await expect(field).toBeDisabled();
    expect(writes).toBe(1);
    await readback.click();
    await expect(
      page.getByText(
        "Các giá trị của nhóm đọc lại khớp bản vừa yêu cầu. Đây là hiện trạng, không phải biên nhận xác nhận lần ghi trước.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(field).toHaveValue(String(before.low_stock_threshold + 1));
    await expect(save).toBeDisabled();
    expect(writes).toBe(1);
  } finally {
    await page.unroute("**/api/v1/admin/settings");
    if (await readback.isVisible()) await readback.click();
    await field.fill(String(before.low_stock_threshold));
    await save.click();
    await expect.poll(read).toEqual(before);
  }
});

test("lost price response locks writes until a fresh read and preserves the original stock", async ({
  page,
}) => {
  await login(page);
  const sku = process.env.E2E_ADMIN_SKU ?? "cane-candy";
  const read = async () =>
    (await (await page.request.get("/api/v1/admin/skus")).json()).items.find(
      (item: { sku: string }) => item.sku === sku,
    );
  const before = await read();
  let writes = 0;
  await page.route(`**/api/v1/admin/skus/${sku}`, async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    writes++;
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    if (writes === 1) await route.abort("failed");
    else await route.fulfill({ response });
  });
  await page.getByRole("link", { name: "Kho & giá", exact: true }).click();
  const open = () =>
    page
      .getByRole("row")
      .filter({ hasText: before.name })
      .getByRole("button", { name: "Giá / bán", exact: true })
      .click();
  await open();
  const dialog = page.getByRole("dialog"),
    price = dialog.getByLabel("Giá bán (đ)", { exact: true });
  const save = dialog.getByRole("button", { name: "Lưu thay đổi", exact: true });
  const readback = dialog.getByRole("button", { name: "Đọc lại dữ liệu hiện tại", exact: true });
  try {
    await price.fill(String(before.priceVnd + 1));
    await save.click();
    await expect(readback).toBeVisible();
    await expect(price).toBeDisabled();
    expect(writes).toBe(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();
    await readback.click();
    await expect(dialog).toHaveCount(0);
    expect(writes).toBe(1);
    const after = await read();
    expect(after.priceVnd).toBe(before.priceVnd + 1);
    expect(after.stockQty).toBe(before.stockQty);
  } finally {
    await page.unroute(`**/api/v1/admin/skus/${sku}`);
    if (await readback.isVisible()) await readback.click();
    if ((await dialog.count()) === 0) await open();
    await price.fill(String(before.priceVnd));
    await save.click();
    await expect.poll(async () => (await read()).priceVnd).toBe(before.priceVnd);
    expect((await read()).stockQty).toBe(before.stockQty);
  }
});
