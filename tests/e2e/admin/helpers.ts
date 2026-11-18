import { readFile } from "node:fs/promises";
import { expect, type Page, type APIRequestContext, type Cookie } from "@playwright/test";
const sessions = new Map<string, Cookie[]>();
export async function login(page: Page, role: "owner" | "operator" = "owner") {
  const existing = sessions.get(role);
  if (existing) {
    await page.context().addCookies(existing);
    await page.goto("/admin/orders");
    await expect(page.getByRole("heading", { name: "Đơn hàng", exact: true })).toBeVisible();
    return;
  }
  const inputs = JSON.parse(await readFile(process.env.E2E_ADMIN_INPUTS!, "utf8"));
  await page.goto("/admin/login");
  await page.getByLabel("Tên đăng nhập", { exact: true }).fill(inputs[role]);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(inputs.password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Đơn hàng", exact: true })).toBeVisible();
  sessions.set(role, await page.context().cookies());
}
export async function currentOrder(request: APIRequestContext, number: string) {
  const result = await request.get(`/api/v1/admin/orders?search=${encodeURIComponent(number)}`);
  expect(result.status()).toBe(200);
  const id = (await result.json()).items.find(
    (item: { orderNumber: string }) => item.orderNumber === number,
  )?.id;
  expect(id).toBeTruthy();
  const response = await request.get(`/api/v1/admin/orders/${id}`);
  expect(response.status()).toBe(200);
  return response.json();
}
export async function placeOrder(
  request: APIRequestContext,
  fulfillmentMethod: "delivery" | "pickup",
  paymentMethod: "cod" | "bank_transfer",
) {
  const settings = await request.get("/api/v1/admin/settings");
  const values = (await settings.json()).values;
  const body = {
    items: [{ sku: process.env.E2E_ADMIN_SKU ?? "cane-candy", quantity: 1 }],
    fulfillmentMethod,
    paymentMethod,
    address:
      fulfillmentMethod === "delivery"
        ? { wardCode: values.delivery_zones[0].wardCode, line1: "WP06 MOCK local test" }
        : null,
  };
  const quote = await request.post("/api/v1/checkout/quote", { data: body });
  expect(quote.status()).toBe(200);
  const quoted = await quote.json();
  expect(quoted.canSubmit, "Local mock catalog/settings must support the acceptance case").toBe(
    true,
  );
  const options = {
    headers: { "Idempotency-Key": crypto.randomUUID() },
    data: {
      ...body,
      recipient: {
        name: "WP06 MOCK Guest",
        phone: "0900000006",
        email: "wp06-mock@example.invalid",
      },
      expectedTotalVnd: quoted.totalVnd,
      note: "WP06 local acceptance fixture",
    },
  };
  let response = await request.post("/api/v1/orders", options);
  if (response.status() === 429) {
    const seconds = Number(response.headers()["retry-after"]);
    expect(Number.isInteger(seconds) && seconds >= 0 && seconds <= 60).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, (seconds + 1) * 1000));
    response = await request.post("/api/v1/orders", options);
  }
  expect(response.status()).toBe(201);
  return response.json();
}
export async function openOrder(page: Page, number: string) {
  await page.getByLabel("Tìm mã, tên hoặc điện thoại", { exact: true }).fill(number);
  await page.getByRole("button", { name: "Tìm", exact: true }).click();
  const card = page.getByRole("button").filter({ has: page.getByText(number, { exact: true }) });
  await card.click();
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: number, exact: true }),
  ).toBeVisible();
}
export async function confirmAction(page: Page, label: string) {
  await page.getByRole("dialog").getByRole("button", { name: label, exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: label, exact: true })).toBeVisible();
  const checks = dialog.locator('input[type="checkbox"][required]');
  for (const check of await checks.all()) await check.check();
  await dialog.getByRole("button", { name: "Xác nhận", exact: true }).click();
}
