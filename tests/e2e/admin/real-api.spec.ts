import { test, expect } from "@playwright/test";
import { currentOrder, login, openOrder, placeOrder, confirmAction } from "./helpers";
test.skip(
  !process.env.E2E_ADMIN_INPUTS || !process.env.E2E_REAL_API,
  "Requires owned local API and private fixture staff inputs; no interception.",
);
test("real session, role boundaries, separate theme and responsive shell", async ({
  page,
  context,
}) => {
  await login(page);
  const session = (await context.cookies()).find((cookie) => cookie.name === "__Host-cane-session");
  expect(session?.secure).toBe(true);
  expect(session?.httpOnly).toBe(true);
  expect(session?.sameSite).toBe("Lax");
  expect(session?.path).toBe("/");
  expect((await page.request.get("/api/v1/admin/me")).headers()["x-csrf-token"]).toBeTruthy();
  const documentResponse = await page.request.get("/admin/orders");
  expect(documentResponse.headers()["cache-control"]).toContain("no-store");
  expect(documentResponse.headers()["referrer-policy"]).toBe("no-referrer");
  expect(documentResponse.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.locator("body")).toHaveClass(/cane-admin/);
  const iconDimensions = await page.locator(".admin-icon img").evaluateAll(async (images) =>
    Promise.all(
      images
        .filter((image) => image.getBoundingClientRect().width > 0)
        .map(async (image) => {
          const svg = await (await fetch((image as HTMLImageElement).src)).text();
          const root = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
          return {
            width: image.getBoundingClientRect().width,
            height: image.getBoundingClientRect().height,
            sourceWidth: Number(root.getAttribute("width")),
            sourceHeight: Number(root.getAttribute("height")),
          };
        }),
    ),
  );
  for (const icon of iconDimensions) {
    expect(Math.abs(icon.width - icon.sourceWidth)).toBeLessThan(0.02);
    expect(Math.abs(icon.height - icon.sourceHeight)).toBeLessThan(0.02);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Kho & giá", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Kho & giá", exact: true })).toBeVisible();
  await expect(
    page.getByRole("cell", { name: "Cane Juice · Bottle", exact: false }).first(),
  ).toBeVisible();
  await page.getByRole("link", { name: "Cài đặt", exact: true }).click();
  await page.getByRole("button", { name: /Ngưỡng vận hành/ }).click();
  await expect(page.getByRole("heading", { name: "Ngưỡng vận hành", exact: true })).toBeVisible();
  await page.screenshot({
    path: `${process.env.E2E_ARTIFACTS_DIR}/settings-${test.info().project.name}.png`,
    fullPage: true,
  });
  await context.clearCookies();
  await login(page, "operator");
  await expect(page.getByRole("link", { name: "Cài đặt", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Đối soát", exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Kho & giá", exact: true }).click();
  await expect(page.getByText("Chỉ đọc · Nhân viên", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Nhập / điều chỉnh", exact: true })).toHaveCount(0);
  expect((await page.request.get("/api/v1/admin/settings")).status()).toBe(403);
});
for (const fulfillment of ["delivery", "pickup"] as const)
  for (const payment of ["cod", "bank_transfer"] as const) {
    test(`real UI lifecycle ${fulfillment} / ${payment}`, async ({ page }) => {
      await login(page);
      const placed = await placeOrder(page.request, fulfillment, payment);
      const number = placed.order.orderNumber;
      if (payment === "bank_transfer")
        await page.getByRole("button", { name: "Chờ tiền", exact: true }).click();
      await openOrder(page, number);
      if (payment === "bank_transfer") {
        const dialog = page.getByRole("dialog");
        const confirmPayment = dialog.getByRole("button", {
          name: "Xác nhận đã nhận tiền",
          exact: true,
        });
        await confirmPayment.click();
        await expect(dialog.getByRole("heading", { name: "Xác nhận đã nhận tiền" })).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(confirmPayment).toBeFocused();
        await confirmPayment.click();
        await dialog.getByLabel(/Số tiền đã nhận/).fill(String(placed.order.totalVnd));
        await dialog
          .getByLabel("Mã giao dịch thật", { exact: true })
          .fill(`WP06-${crypto.randomUUID()}`);
        await dialog
          .getByLabel("Mã ngân hàng nhận", { exact: true })
          .fill(placed.bankInstructions.bankCode);
        await dialog
          .getByLabel("Tài khoản nhận", { exact: true })
          .fill(placed.bankInstructions.accountNo);
        await dialog
          .getByLabel("Nội dung giao dịch thật", { exact: true })
          .fill(placed.bankInstructions.transferContent);
        await dialog.getByLabel(/Thời điểm giao dịch/).fill("2026-11-17T12:00");
        for (const check of await dialog.locator('input[type="checkbox"][required]').all())
          await check.check();
        await dialog.getByRole("button", { name: "Xác nhận", exact: true }).click();
        await expect
          .poll(async () => (await currentOrder(page.request, number)).order.status)
          .toBe("confirmed");
      }
      await confirmAction(page, "Bắt đầu chuẩn bị");
      await expect
        .poll(async () => (await currentOrder(page.request, number)).order.status)
        .toBe("preparing");
      await confirmAction(page, fulfillment === "delivery" ? "Bắt đầu giao hàng" : "Sẵn sàng lấy");
      await expect
        .poll(async () => (await currentOrder(page.request, number)).order.status)
        .toBe(fulfillment === "delivery" ? "shipping" : "ready_for_pickup");
      if (fulfillment === "delivery") await confirmAction(page, "Giao thành công");
      else {
        await page
          .getByRole("dialog")
          .getByRole("button", { name: "Bàn giao tại shop", exact: true })
          .click();
        const dialog = page.getByRole("dialog");
        await expect(
          dialog.getByRole("heading", { name: "Bàn giao tại shop", exact: true }),
        ).toBeVisible();
        if (payment === "cod")
          await dialog.getByLabel(/Số tiền đã nhận/).fill(String(placed.order.totalVnd));
        for (const check of await dialog.locator('input[type="checkbox"][required]').all())
          await check.check();
        await dialog.getByRole("button", { name: "Xác nhận", exact: true }).click();
      }
      await expect
        .poll(async () => (await currentOrder(page.request, number)).order.status)
        .toBe("completed");
      const final = await currentOrder(page.request, number);
      expect(final.order.paymentStatus).toBe(
        fulfillment === "delivery" && payment === "cod" ? "unpaid" : "paid",
      );
      expect(
        final.timeline.filter((event: { toStatus: string }) => event.toStatus === "completed"),
      ).toHaveLength(1);
      await page.screenshot({
        path: `${process.env.E2E_ARTIFACTS_DIR}/lifecycle-${fulfillment}-${payment}-${test.info().project.name}.png`,
        fullPage: true,
      });
    });
  }
