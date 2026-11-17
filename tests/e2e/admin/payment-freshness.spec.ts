import { test, expect } from "@playwright/test";
import type { Payment } from "../../../src/features/admin/orders/types";
import { login } from "./helpers";

test.skip(
  !process.env.E2E_ADMIN_INPUTS || !process.env.E2E_REAL_API,
  "Owned local API and fixture staff required.",
);

// Only receipt GETs are simulated. No real payment or external refund is performed.
const receipt: Payment = {
  id: "00000000-0000-4000-8000-000000000006",
  orderId: null,
  method: "cash",
  amountVnd: 10000,
  status: "succeeded",
  appliedToOrder: false,
  orderLinkVerified: false,
  reference: null,
  bankReceipt: null,
  needsReview: true,
  note: "WP06 MOCK receipt freshness regression",
  confirmedBy: "MOCK Owner",
  confirmedAt: "2026-11-17T05:00:00Z",
  reviewedBy: null,
  reviewedAt: null,
  refundedAt: null,
  refundReference: null,
};

for (const scenario of [
  { action: "Xác nhận đã hoàn đủ", change: "refunded" },
  { action: "Đối soát", change: "refunded" },
  { action: "Xác nhận đã hoàn đủ", change: "unchanged" },
] as const) {
  test(`simulated fresh receipt ${scenario.change} gates ${scenario.action}`, async ({ page }) => {
    await login(page);
    let payment = { ...receipt };
    let reads = 0;
    let writes = 0;
    await page.route("**/api/v1/admin/payments?*", async (route) => {
      reads++;
      await route.fulfill({
        json: {
          items: [payment],
          page: 1,
          pageSize: Number(new URL(route.request().url()).searchParams.get("pageSize")),
          total: 1,
          serverTime: "2026-11-17T05:00:00Z",
        },
      });
    });
    await page.route("**/api/v1/admin/payments/*/*", async (route) => {
      writes++;
      await route.abort();
    });
    await page.getByRole("button", { name: "Đối soát", exact: true }).click();
    await page
      .getByRole("row")
      .filter({ hasText: receipt.id })
      .getByRole("button", { name: "Xem", exact: true })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("heading", { name: "Chi tiết khoản thu", exact: true }),
    ).toBeVisible();
    if (scenario.change === "refunded") {
      payment = {
        ...receipt,
        status: "refunded",
        refundedAt: "2026-11-17T05:01:00Z",
        refundReference: "WP06-MOCK-ALREADY-REFUNDED",
      };
    }
    const before = reads;
    await dialog.getByRole("button", { name: scenario.action, exact: true }).click();
    await expect.poll(() => reads).toBeGreaterThan(before);
    if (scenario.change === "unchanged") {
      await expect(
        dialog.getByRole("heading", { name: "Xác nhận đã hoàn tiền", exact: true }),
      ).toBeVisible();
      await expect(
        dialog.getByLabel("Tham chiếu / chứng từ hoàn tiền", { exact: true }),
      ).toBeVisible();
    } else {
      await expect(dialog.getByRole("alert")).toBeVisible();
      await expect(
        dialog.getByRole("heading", { name: "Chi tiết khoản thu", exact: true }),
      ).toBeVisible();
      await expect(dialog.getByRole("button", { name: "Đối soát", exact: true })).toHaveCount(0);
      if (scenario.change === "refunded") {
        await expect(dialog).toContainText("WP06-MOCK-ALREADY-REFUNDED");
        await expect(
          dialog.getByRole("button", { name: "Xác nhận đã hoàn đủ", exact: true }),
        ).toHaveCount(0);
      }
      await expect(page.getByLabel("Tham chiếu / chứng từ hoàn tiền", { exact: true })).toHaveCount(
        0,
      );
      await expect(page.getByText(/Hoàn tiền bên ngoài trước khi xác nhận/)).toHaveCount(0);
    }
    expect(writes).toBe(0);
  });
}
