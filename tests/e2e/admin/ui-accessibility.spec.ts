import { test, expect } from "@playwright/test";
import { login } from "./helpers";

test.skip(
  !process.env.E2E_ADMIN_INPUTS || !process.env.E2E_REAL_API,
  "Requires owned local API and private fixture staff inputs.",
);

test("real login exposes pending and invalid credentials to keyboard users", async ({ page }) => {
  await page.goto("/admin/login");
  await page
    .getByLabel("Tên đăng nhập", { exact: true })
    .fill(`wp06-invalid-${crypto.randomUUID()}`);
  const password = page.getByLabel("Mật khẩu", { exact: true });
  await password.fill("invalid-local-review");
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const endpoint = "**/api/v1/admin/auth/login";
  await page.route(endpoint, async (route) => {
    await gate;
    await route.continue();
  });
  try {
    const requested = page.waitForRequest((request) => request.url().endsWith("/admin/auth/login"));
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await requested;
    await expect(page.locator("form")).toHaveAttribute("aria-busy", "true");
    await expect(password).toBeDisabled();
    await expect(page.getByRole("button", { name: "Hiện mật khẩu", exact: true })).toBeDisabled();
    release();
    const error = page.getByText("Tên đăng nhập hoặc mật khẩu chưa đúng.", { exact: true });
    await expect(error).toBeVisible();
    await expect(password).toHaveValue("");
    await expect(password).toHaveAttribute("aria-invalid", "true");
    await expect(password).toHaveAttribute("aria-describedby", (await error.getAttribute("id"))!);
    await expect(password).toBeFocused();
    await expect(page.locator("form")).toHaveAttribute("aria-busy", "false");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    );
  } finally {
    release();
    await page.unrouteAll({ behavior: "wait" });
  }
});

test("real catalog dialogs restore their async opener and table supports keyboard scroll", async ({
  page,
}) => {
  await login(page);
  await page.getByRole("link", { name: "Kho & giá", exact: true }).click();
  const table = page.getByRole("region", { name: "Bảng tồn kho", exact: true });
  await expect(page.getByRole("button", { name: "Giá / bán", exact: true }).first()).toBeVisible();
  await table.focus();
  await expect(table).toBeFocused();
  if (await table.evaluate((element) => element.scrollWidth > element.clientWidth)) {
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  }
  const stock = page.getByRole("button", { name: "Nhập / điều chỉnh", exact: true });
  await stock.click();
  let dialog = page.getByRole("dialog", { name: "Nhập / điều chỉnh kho", exact: true });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(stock).toBeFocused();

  const price = page.getByRole("button", { name: "Giá / bán", exact: true }).first();
  await price.click();
  dialog = page.getByRole("dialog", { name: "Giá & trạng thái bán", exact: true });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Nhập / điều chỉnh kho", exact: true }).click();
  dialog = page.getByRole("dialog", { name: "Nhập / điều chỉnh kho", exact: true });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(price).toBeFocused();
});
