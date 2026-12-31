import { test, expect, openPanel, waitForStorefront } from "./helpers/storefront";

/** Opt in against an owned, freshly seeded environment. No API interception. */
test.skip(
  !process.env.E2E_REAL_API,
  "Requires the isolated WP03 backend and CANE_API_UPSTREAM production build.",
);
for (const fulfillment of ["delivery", "pickup"] as const)
  for (const payment of ["cod", "bank_transfer"] as const) {
    test(`real API: ${fulfillment} + ${payment}, recorded result and replay`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(() =>
        localStorage.setItem(
          "cane-storefront-cart",
          JSON.stringify({
            version: 1,
            state: { lines: [{ productId: "cane-juice-bottle", quantity: 1 }] },
          }),
        ),
      );
      await page.goto("/en/products");
      await waitForStorefront(page, "/en/products");
      const cart = await openPanel(page, "cart");
      await cart.getByRole("button", { name: "CHECKOUT", exact: true }).click();
      const dialog = page.locator("#storefront-checkout");
      if (fulfillment === "pickup")
        await dialog.getByRole("button", { name: "Pick up", exact: true }).click();
      await dialog.getByLabel("FULL NAME", { exact: true }).fill("WP05 MOCK Guest");
      await dialog.getByLabel("PHONE NUMBER", { exact: true }).fill("0338825982");
      await dialog
        .getByLabel("EMAIL FOR ORDER UPDATES", { exact: true })
        .fill(process.env.E2E_CUSTOMER_EMAIL ?? "wp05-guest@example.invalid");
      if (fulfillment === "delivery") {
        await dialog.getByLabel("WARD", { exact: true }).selectOption("19885");
        await dialog.getByLabel("STREET AND HOUSE NUMBER", { exact: true }).fill("WP03 MOCK house");
      }
      await dialog.getByRole("button", { name: "REVIEW ORDER", exact: true }).click();
      if (payment === "bank_transfer")
        await dialog.getByRole("button", { name: "Bank transfer", exact: true }).click();
      const responsePromise = page.waitForResponse(
        (response) =>
          response.url().endsWith("/api/v1/orders") && response.request().method() === "POST",
      );
      await dialog.getByRole("button", { name: /^PLACE ORDER/ }).click();
      const response = await responsePromise;
      expect(response.status()).toBe(201);
      const result = await response.json();
      expect(result.order.paymentStatus).toBe("unpaid");
      expect(result.order.totalVnd).toBe(fulfillment === "pickup" ? 12000 : 27000);
      expect(result.order.status).toBe(payment === "cod" ? "confirmed" : "awaiting_payment");
      await expect(
        dialog.getByRole("heading", {
          name: payment === "bank_transfer" ? "BANK TRANSFER" : "THANK YOU!",
        }),
      ).toBeVisible();
      await expect(dialog.getByRole("link", { name: "VIEW ORDER", exact: true })).toHaveAttribute(
        "href",
        /^\/en\/orders\/view#t=/,
      );
      const request = response.request();
      const replay = await page.request.post("/api/v1/orders", {
        headers: { "Idempotency-Key": request.headers()["idempotency-key"] },
        data: request.postDataJSON(),
      });
      expect(replay.status()).toBe(200);
      expect((await replay.json()).order).toEqual(result.order);
      expect(
        JSON.parse((await page.evaluate(() => localStorage.getItem("cane-storefront-cart")))!).state
          .lines,
      ).toEqual([]);
      const href = await dialog
        .getByRole("link", { name: "VIEW ORDER", exact: true })
        .getAttribute("href");
      await dialog.getByRole("link", { name: "VIEW ORDER", exact: true }).click();
      const detail = page.locator("#storefront-order");
      await expect(detail.getByText(result.order.orderNumber, { exact: true })).toBeVisible();
      await detail.getByRole("button", { name: "Close order", exact: true }).click();
      await expect(detail).not.toHaveAttribute("open", "");
      await page.goto(href!);
      await waitForStorefront(page, "/en/orders/view", { overlayOpen: true });
      const linkedDetail = page.locator("#storefront-order");
      await expect(linkedDetail.getByText(result.order.orderNumber, { exact: true })).toBeVisible();
      await expect(linkedDetail.getByText("WP05 MOCK Guest", { exact: false })).toBeVisible();
      const token = new URL(result.viewUrl).hash.slice(3);
      const read = await page.request.get("/api/v1/guest/order", {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(read.status()).toBe(200);
      const dto = await read.json();
      expect(dto.order.totals.totalVnd).toBe(result.order.totalVnd);
      expect(dto.order.recipient.phoneMasked).toMatch(/5982$/);
      expect(dto.order.recipient).not.toHaveProperty("email");
      expect(dto.order.recipient).not.toHaveProperty("phone");
      if (fulfillment === "delivery" && payment === "bank_transfer") {
        await linkedDetail.getByRole("button", { name: "Request cancel", exact: true }).click();
        await linkedDetail.getByLabel("Reason (optional)").fill("WP05 MOCK request");
        await linkedDetail
          .getByRole("button", { name: "Send cancellation request", exact: true })
          .click();
        await expect(
          linkedDetail.getByText(/Cancellation requested\. CANE will review/),
        ).toBeVisible();
        const again = await page.request.post("/api/v1/guest/order/cancel-request", {
          headers: { Authorization: `Bearer ${token}` },
          data: { reason: "do not replace original" },
        });
        expect(again.status()).toBe(200);
        expect((await again.json()).cancelRequested).toBe(true);
      }
    });
  }
