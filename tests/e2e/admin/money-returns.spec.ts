import { test, expect, type Page } from "@playwright/test";
import { login, placeOrder, openOrder, currentOrder, confirmAction } from "./helpers";
test.skip(
  !process.env.E2E_ADMIN_INPUTS || !process.env.E2E_REAL_API,
  "Owned local API + fixture staff required; no interception.",
);
async function confirmBank(page: Page, placed: Awaited<ReturnType<typeof placeOrder>>) {
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Xác nhận đã nhận tiền", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/Số tiền đã nhận/).fill(String(placed.order.totalVnd));
  await dialog.getByLabel("Mã giao dịch thật", { exact: true }).fill(`WP06-${crypto.randomUUID()}`);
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
  await dialog
    .getByRole("checkbox", { name: "Đã nhận đủ tiền và đối chiếu giao dịch thật", exact: true })
    .check();
  await dialog.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect
    .poll(
      async () => (await currentOrder(page.request, placed.order.orderNumber)).order.paymentStatus,
    )
    .toBe("paid");
}
test("real delivery failure returns zero, refunds full principal and never restocks on refund", async ({
  page,
}) => {
  await login(page);
  const placed = await placeOrder(page.request, "delivery", "bank_transfer");
  await page.getByRole("button", { name: "Chờ tiền", exact: true }).click();
  await openOrder(page, placed.order.orderNumber);
  await confirmBank(page, placed);
  await confirmAction(page, "Bắt đầu chuẩn bị");
  await confirmAction(page, "Bắt đầu giao hàng");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Báo / sửa lỗi giao", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByLabel("Lý do bắt buộc", { exact: true })
    .fill("WP06 MOCK delivery failed");
  await page.getByRole("dialog").getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect
    .poll(
      async () => (await currentOrder(page.request, placed.order.orderNumber)).order.deliveryIssue,
    )
    .toBe(true);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Đóng giao thất bại", exact: true })
    .click();
  const close = page.getByRole("dialog");
  await close.getByLabel("Lý do bắt buộc", { exact: true }).fill("WP06 MOCK goods resolved");
  await close.getByLabel("Số lượng còn bán được", { exact: true }).fill("0");
  await close
    .getByLabel("Giải thích khi trả ít hơn số đã mua", { exact: true })
    .fill("WP06 MOCK damaged, no sellable return");
  await close
    .getByRole("checkbox", { name: "Đã kiểm hàng / xác minh hư hoặc thất lạc", exact: true })
    .check();
  await close.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect
    .poll(
      async () => (await currentOrder(page.request, placed.order.orderNumber)).order.paymentStatus,
    )
    .toBe("refund_pending");
  const cancelled = await currentOrder(page.request, placed.order.orderNumber);
  expect(cancelled.order.status).toBe("cancelled");
  expect(cancelled.order.cancelKind).toBe("delivery_failed");
  const movements = async () =>
    (
      await (
        await page.request.get(
          `/api/v1/admin/stock-movements?orderId=${cancelled.order.id}&pageSize=100`,
        )
      ).json()
    ).items;
  const beforeRefund = await movements();
  expect(
    beforeRefund.filter((item: { reason: string }) => item.reason === "delivery_return"),
  ).toHaveLength(0);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Xem bằng chứng khoản chính", exact: true })
    .click();
  await page.getByRole("button", { name: "Mở bằng chứng khoản chính", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Xác nhận đã hoàn đủ", exact: true })
    .click();
  const refund = page.getByRole("dialog");
  await refund
    .getByLabel("Tham chiếu / chứng từ hoàn tiền", { exact: true })
    .fill(`WP06 MOCK refund ${crypto.randomUUID()}`);
  await refund.getByRole("checkbox").check();
  await refund.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect
    .poll(
      async () => (await currentOrder(page.request, placed.order.orderNumber)).order.paymentStatus,
    )
    .toBe("refunded");
  expect(await movements()).toEqual(beforeRefund);
});
test("real unpaid cancellation restores once and resend preserves link horizon", async ({
  page,
}) => {
  await login(page);
  const placed = await placeOrder(page.request, "pickup", "cod");
  await openOrder(page, placed.order.orderNumber);
  const drawer = page.getByRole("dialog", { name: placed.order.orderNumber, exact: true });
  const cancel = drawer.getByRole("button", { name: "Hủy trước bàn giao", exact: true });
  const prepare = drawer.getByRole("button", { name: "Bắt đầu chuẩn bị", exact: true });
  const initialViewport = page.viewportSize()!;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 640 });
    const cancelBox = (await cancel.boundingBox())!;
    const prepareBox = (await prepare.boundingBox())!;
    expect(cancelBox.y, `Both actions should share a row at ${width}px`).toBe(prepareBox.y);
    expect(cancelBox.height).toBeGreaterThanOrEqual(40);
    expect(cancelBox.height).toBeLessThanOrEqual(44);
  }
  await page.setViewportSize(initialViewport);
  await cancel.click();
  await page
    .getByRole("dialog")
    .getByLabel("Lý do bắt buộc", { exact: true })
    .fill("WP06 MOCK cancel before handover");
  await page.getByRole("dialog").getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect
    .poll(async () => (await currentOrder(page.request, placed.order.orderNumber)).order.status)
    .toBe("cancelled");
  const before = await currentOrder(page.request, placed.order.orderNumber);
  expect(before.order.cancelKind).toBe("before_handover");
  expect(before.order.paymentStatus).toBe("unpaid");
  const ledger = await (
    await page.request.get(`/api/v1/admin/stock-movements?orderId=${before.order.id}&reason=cancel`)
  ).json();
  expect(ledger.items).toHaveLength(1);
  expect(ledger.items[0].delta).toBe(1);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Gửi lại / đổi link", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("checkbox", { name: "Đã đối chiếu tên và số điện thoại", exact: true })
    .check();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Xếp email gửi link", exact: true })
    .click();
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: placed.order.orderNumber, exact: true }),
  ).toBeVisible();
  const after = await currentOrder(page.request, placed.order.orderNumber);
  expect(after.order.linkVersion).toBe(before.order.linkVersion);
  expect(after.order.linkExpiresAt).toBe(before.order.linkExpiresAt);
});
