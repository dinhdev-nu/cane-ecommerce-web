import { test, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { login, placeOrder, currentOrder } from "./helpers";

test.skip(
  !process.env.E2E_ADMIN_INPUTS || !process.env.E2E_REAL_API,
  "Owned local API and fixture staff required.",
);

test("real unlinked bank receipt is verified against a fresh target before applying", async ({
  page,
}) => {
  await login(page);
  const placed = await placeOrder(page.request, "delivery", "bank_transfer");
  const orderId = (await currentOrder(page.request, placed.order.orderNumber)).order.id;
  await page.getByRole("button", { name: "Đối soát", exact: true }).click();
  await page.getByRole("button", { name: "Ghi khoản thu", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Số tiền thực nhận (đ)", { exact: true })
    .fill(String(placed.order.totalVnd));
  await dialog.getByLabel("Mã giao dịch thật", { exact: true }).fill(`WP06-${crypto.randomUUID()}`);
  await dialog
    .getByLabel("Mã ngân hàng nhận", { exact: true })
    .fill(placed.bankInstructions.bankCode);
  await dialog
    .getByLabel("Tài khoản nhận", { exact: true })
    .fill(placed.bankInstructions.accountNo);
  await dialog
    .getByLabel("Nội dung chuyển khoản", { exact: true })
    .fill(placed.bankInstructions.transferContent);
  await dialog.getByLabel(/Thời điểm giao dịch/).fill("2026-11-17T12:00");
  await dialog
    .getByRole("checkbox", { name: "Đã kiểm tra và đối chiếu khoản tiền thật", exact: true })
    .check();
  const intake = page.waitForResponse(
    (response) =>
      response.url().endsWith("/admin/payments") && response.request().method() === "POST",
  );
  await dialog.getByRole("button", { name: "Xác nhận", exact: true }).click();
  const receipt = await intake;
  expect(receipt.status()).toBe(200);
  const id = (await receipt.json()).result.paymentId;
  expect((await currentOrder(page.request, placed.order.orderNumber)).order.paymentStatus).toBe(
    "unpaid",
  );
  await page
    .getByRole("row")
    .filter({ hasText: id })
    .getByRole("button", { name: "Xem", exact: true })
    .click();
  await dialog.getByRole("button", { name: "Đối soát", exact: true }).click();
  await expect(
    dialog.getByRole("heading", { name: "Đối soát khoản thu", exact: true }),
  ).toBeVisible();
  const order = dialog.getByLabel("Đơn liên quan (UUID)", { exact: true });
  const checked = dialog.getByRole("checkbox", {
    name: "Đã kiểm tra và đối chiếu khoản tiền thật",
    exact: true,
  });
  await order.fill(orderId);
  await expect(checked).toBeDisabled();
  await dialog.getByRole("button", { name: "Xem và đối chiếu đơn", exact: true }).click();
  await expect(dialog.getByText(placed.order.orderNumber, { exact: false })).toBeVisible();
  await checked.check();
  await order.fill(crypto.randomUUID());
  await expect(checked).not.toBeChecked();
  await expect(checked).toBeDisabled();
  await order.fill(orderId);
  await dialog.getByRole("button", { name: "Xem và đối chiếu đơn", exact: true }).click();
  await expect(checked).toBeEnabled();
  await dialog
    .getByRole("combobox", { name: "Hành động", exact: true })
    .selectOption("apply_to_order");
  await dialog
    .getByLabel("Bằng chứng / lý do xác minh", { exact: true })
    .fill("WP06 MOCK verified recipient and transfer");
  await checked.check();
  await dialog.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect
    .poll(
      async () => (await currentOrder(page.request, placed.order.orderNumber)).order.paymentStatus,
    )
    .toBe("paid");
  const detail = await currentOrder(page.request, placed.order.orderNumber);
  expect(detail.order.status).toBe("confirmed");
  expect(detail.principalPayment.id).toBe(id);
});

test("real minute worker reminds once without cancelling or returning stock", async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== "admin-desktop" || !process.env.E2E_ADMIN_WORKER,
    "One owned worker capture acceptance, enabled explicitly.",
  );
  test.setTimeout(180_000);
  await login(page);
  const readSettings = async () =>
    (await (await page.request.get("/api/v1/admin/settings")).json()).values;
  const before = await readSettings();
  let placed: Awaited<ReturnType<typeof placeOrder>>;
  await page.getByRole("link", { name: "Cài đặt", exact: true }).click();
  await page.getByRole("button", { name: /Ngưỡng vận hành/ }).click();
  const field = page.getByLabel("Mốc chờ chuyển khoản (phút)", { exact: true });
  try {
    await field.fill("1");
    await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
    await expect.poll(async () => (await readSettings()).bank_hold_min).toBe(1);
    placed = await placeOrder(page.request, "pickup", "bank_transfer");
  } finally {
    await field.fill(String(before.bank_hold_min));
    await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
    await expect.poll(readSettings).toEqual(before);
  }
  const read = () => currentOrder(page.request, placed.order.orderNumber);
  const orderId = (await read()).order.id;
  const ledger = async () => {
    const response = await page.request.get(`/api/v1/admin/stock-movements?orderId=${orderId}`);
    expect(response.status()).toBe(200);
    return (await response.json()).items;
  };
  const initialLedger = await ledger();
  expect(initialLedger).toHaveLength(1);
  expect(initialLedger[0].reason).toBe("order");
  expect(initialLedger[0].delta).toBe(-1);
  await expect
    .poll(
      async () =>
        (await read()).timeline.filter(
          (event: { kind: string }) => event.kind === "owner_payment_due",
        ).length,
      { timeout: 140_000, intervals: [3000, 5000] },
    )
    .toBe(1);
  const after = await read();
  expect(after.order.status).toBe("awaiting_payment");
  expect(after.order.paymentStatus).toBe("unpaid");
  expect(await ledger()).toEqual(initialLedger);
  expect(after.order.paymentReminderAt).toEqual(expect.any(String));
  expect(Number.isFinite(Date.parse(after.order.paymentReminderAt))).toBe(true);
  await writeFile(
    `${process.env.E2E_ARTIFACTS_DIR}/reminder-order.private.json`,
    JSON.stringify({ id: orderId, paymentReminderAt: after.order.paymentReminderAt }),
  );
});
