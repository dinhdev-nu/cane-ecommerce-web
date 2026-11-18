import { test, expect, type Locator } from "@playwright/test";
import { login } from "./helpers";

test.skip(!process.env.E2E_REAL_API || !process.env.E2E_ADMIN_INPUTS, "Requires local API fixture");

async function expectUncovered(control: Locator) {
  await expect(control).toBeInViewport();
  expect(
    await control.evaluate((element) => {
      const r = element.getBoundingClientRect();
      return [0.2, 0.5, 0.8].every((part) =>
        element.contains(document.elementFromPoint(r.x + r.width * part, r.y + r.height / 2)),
      );
    }),
    "The control must receive pointer input across its visible width",
  ).toBe(true);
}

test("admin navigation never covers the content scrollport", async ({ page }) => {
  await login(page);
  for (const name of ["Đơn hàng", "Kho & giá", "Cài đặt"]) {
    await page.getByRole("link", { name, exact: true }).click();
    const main = page.getByRole("main");
    const dock = page.getByRole("navigation", { name: "Quản trị", exact: true });
    for (const position of [0, 0.5, 1]) {
      await main.evaluate((element, fraction) => {
        element.scrollTop = (element.scrollHeight - element.clientHeight) * fraction;
      }, position);
      const content = await main.boundingBox();
      const navigation = await dock.boundingBox();
      expect(content!.y + content!.height).toBeLessThanOrEqual(navigation!.y);
      await expectUncovered(dock.getByRole("link", { name, exact: true }));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    );
    expect(
      await main.evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});

test("settings keep the form within the viewport and scroll only the delivery table horizontally", async ({
  page,
}) => {
  await login(page);
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.getByRole("link", { name: "Cài đặt", exact: true }).click();
    for (const group of [
      "Cửa hàng",
      "Giao hàng",
      "Thanh toán",
      "Hỗ trợ & thông báo",
      "Ngưỡng vận hành",
    ]) {
      await page.getByRole("button", { name: new RegExp(`^${group}`) }).click();
      await expect(page.getByRole("heading", { name: group, exact: true })).toBeVisible();
      const main = page.getByRole("main");
      expect(
        await main.evaluate((element) => element.scrollWidth - element.clientWidth),
        `${group} at ${width}px must not widen the form`,
      ).toBeLessThanOrEqual(1);
      if (group === "Giao hàng" && width < 600) {
        const table = page.getByRole("region", { name: "Phường / xã được giao", exact: true });
        expect(await table.evaluate((element) => element.scrollWidth)).toBeGreaterThan(
          await table.evaluate((element) => element.clientWidth),
        );
        await table.evaluate((element) => {
          element.scrollLeft = element.scrollWidth;
        });
        const remove = table.getByRole("button", { name: "Xóa dòng", exact: true }).last();
        await remove.scrollIntoViewIfNeeded();
        await expectUncovered(remove);
      }
      const back = page.getByRole("button", { name: "‹ Cài đặt", exact: true });
      await back.scrollIntoViewIfNeeded();
      await expectUncovered(back);
      await back.click();
    }
  }
});

test("short dialogs scroll every field without hiding their actions", async ({ page }) => {
  await login(page);
  await page.setViewportSize({ width: 720, height: 500 });
  await page.getByRole("link", { name: "Kho & giá", exact: true }).click();
  await page.getByRole("button", { name: "Nhập / điều chỉnh", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Nhập / điều chỉnh kho", exact: true });
  const body = dialog.locator(".admin-dialog-body");
  const footer = dialog.locator("footer");
  const bodyBox = await body.boundingBox();
  const footerBox = await footer.boundingBox();
  expect(bodyBox!.y + bodyBox!.height).toBeLessThanOrEqual(footerBox!.y);
  for (const label of ["Sản phẩm", "Số lượng nhập thêm", "Lý do bắt buộc"]) {
    const field = dialog.getByLabel(label === "Sản phẩm" ? /^Sản phẩm/ : label);
    await field.focus();
    await field.scrollIntoViewIfNeeded();
    await expectUncovered(field);
    await expectUncovered(dialog.getByRole("button", { name: "Ghi nhận điều chỉnh", exact: true }));
    await expectUncovered(dialog.getByRole("button", { name: "Đóng", exact: true }));
  }
  await body.evaluate((element) => (element.scrollTop = element.scrollHeight));
  await expect(dialog.getByText(/Khi tồn đổi, tải lại và quyết định/)).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("mobile drawers keep even insets on all sides", async ({ page }) => {
  await login(page);
  await page.getByRole("link", { name: "Kho & giá", exact: true }).click();
  const price = page.getByRole("button", { name: "Giá / bán", exact: true }).first();
  const drawer = page.getByRole("dialog", { name: "Giá & trạng thái bán", exact: true });
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 640 });
    await price.click();
    await expect(drawer).toBeVisible();
    const insets = await drawer.evaluate((element) => {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      return [left, innerWidth - right, top, innerHeight - bottom];
    });
    expect(insets, `Drawer insets at ${width}px`).toEqual([6, 6, 6, 6]);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  }
});

test("payment intake fits a 320px wide short dialog without horizontal scrolling", async ({
  page,
}) => {
  await login(page);
  await page.setViewportSize({ width: 320, height: 500 });
  await page.getByRole("button", { name: "Đối soát", exact: true }).click();
  await page.getByRole("button", { name: "Ghi khoản thu", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Ghi khoản thu", exact: true });
  const body = dialog.locator(".admin-dialog-body");
  expect(
    await body.evaluate((element) => element.scrollWidth - element.clientWidth),
  ).toBeLessThanOrEqual(1);
  const timestamp = dialog.getByLabel("Thời điểm giao dịch (giờ Việt Nam)", { exact: true });
  await timestamp.focus();
  await timestamp.scrollIntoViewIfNeeded();
  await expectUncovered(timestamp);
  await expectUncovered(dialog.getByRole("button", { name: "Xác nhận", exact: true }));
});

test.describe("narrow viewport with mouse and keyboard", () => {
  test.use({ isMobile: false, hasTouch: false });

  test("selected progress keeps contrast on hover and focus rings fit their controls", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await login(page);

    const progress = page.getByRole("navigation", { name: "Tiến độ", exact: true });
    const selected = progress.getByRole("button", { pressed: true });
    const selectedFill = await selected.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );
    await selected.hover();
    await expect(selected).toHaveCSS("background-color", selectedFill);

    const search = page.getByLabel("Tìm mã, tên hoặc điện thoại", { exact: true });
    await page.keyboard.press("Tab");
    await search.focus();
    await expect(search).toBeFocused();
    await expect(page.locator(".admin-search")).toHaveCSS("outline-style", "solid");

    await page.getByRole("link", { name: "Cài đặt", exact: true }).click();
    await page.keyboard.press("Tab");
    for (const name of [/^Cửa hàng/, /^Ngưỡng vận hành/]) {
      const group = page.getByRole("button", { name });
      await group.focus();
      await expect(group).toBeFocused();
      expect(
        await group.evaluate((element) => {
          const style = getComputedStyle(element);
          return Number.parseFloat(style.outlineWidth) + Number.parseFloat(style.outlineOffset);
        }),
        "The outline must fit inside the clipped settings panel",
      ).toBeLessThanOrEqual(0);
    }
  });
});
