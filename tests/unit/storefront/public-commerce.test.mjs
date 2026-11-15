import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { checkCatalog } from "../../../scripts/catalog/catalog-contract.mjs";

const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/"))
      return {
        url: new URL(`../../../src/${specifier.slice(2)}.ts`, import.meta.url).href,
        shortCircuit: true,
      };
    if (
      specifier.startsWith(".") &&
      !/\.[a-z]+$/.test(specifier) &&
      context.parentURL?.includes("/src/")
    )
      return nextResolve(`${specifier}.ts`, context);
    return nextResolve(specifier, context);
  },
});
const { formatVnd, isVnd, lineAmount } = await import("../../../src/lib/money.ts");
const { parsePrices } = await import("../../../src/features/storefront/catalog/prices-schema.ts");
const { parseShop, supportHref } = await import("../../../src/features/storefront/shop/schema.ts");
const { cartSubtotal } = await import("../../../src/features/storefront/cart/pricing.ts");
const { publicGet, PublicApiError } = await import("../../../src/services/http/public-client.ts");
hook.deregister();
const now = "2026-11-15T06:00:00Z";
const price = { sku: "cane-tea", priceVnd: 35001, availability: "out", deliveryScope: "city" };

test("VND keeps every dong and rejects unsafe arithmetic, including total overflow", () => {
  assert.equal(formatVnd(35001), "35.001đ");
  assert.equal(formatVnd(Number.MAX_SAFE_INTEGER), "9.007.199.254.740.991đ");
  for (const invalid of [0, -1, 1.5, "35000", NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])
    assert.equal(isVnd(invalid, true), false);
  assert.equal(lineAmount(35001, 2), 70002);
  assert.equal(lineAmount(Number.MAX_SAFE_INTEGER, 2), null);
  const lines = [{ productId: "cane-tea", quantity: 2 }];
  assert.equal(cartSubtotal(lines, { items: [price] }), 70002);
  assert.equal(cartSubtotal(lines, undefined), null);
  assert.equal(
    cartSubtotal([...lines, { productId: "cane-candy", quantity: 1 }], { items: [price] }),
    null,
  );
  assert.equal(
    cartSubtotal([{ productId: "cane-tea", quantity: 2 }], {
      items: [{ ...price, priceVnd: Number.MAX_SAFE_INTEGER }],
    }),
    null,
  );
  assert.equal(
    cartSubtotal(
      [
        { productId: "cane-tea", quantity: 1 },
        { productId: "cane-candy", quantity: 1 },
      ],
      {
        items: [
          { ...price, priceVnd: Number.MAX_SAFE_INTEGER },
          { ...price, sku: "cane-candy" },
        ],
      },
    ),
    null,
  );
  assert.equal(cartSubtotal([], undefined), 0);
});
test("prices ignore extra fields/unknown SKU but fail closed on bad money/duplicates/shapes", () => {
  const parse = (items) =>
    parsePrices({ serverTime: now, items, futureField: true }, new Set(["cane-tea"]));
  assert.deepEqual(parse([{ ...price, exactStock: 99 }, { sku: "future-sku" }]).items, [price]);
  assert.deepEqual(parse([]).items, []);
  for (const value of [0, -1, 1.5, "35001", null, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => parse([{ ...price, priceVnd: value }]));
  assert.throws(() => parse([price, price]));
  assert.throws(() => parsePrices({ items: [price] }, new Set(["cane-tea"])));
});
test("shop preserves nulls/zero, rejects malformed config and only renders safe support URLs", () => {
  const shop = {
    storeName: null,
    address: null,
    openingHours: null,
    pickupGuidance: null,
    acceptingOrders: false,
    enabledPaymentMethods: [],
    bankConfirmationMode: "manual",
    deliveryEnabled: false,
    shippingFeeVnd: 0,
    freeShipThresholdVnd: null,
    maxQtyPerSku: 99,
    deliveryZones: [],
    support: null,
  };
  assert.deepEqual(parseShop({ ...shop, futureField: "ignored" }), shop);
  assert.equal(parseShop({ ...shop, bankConfirmationMode: "auto" }).bankConfirmationMode, "auto");
  for (const bankConfirmationMode of [
    ["manual"],
    ["auto"],
    null,
    undefined,
    true,
    0,
    {},
    "MANUAL",
    "",
  ])
    assert.throws(() => parseShop({ ...shop, bankConfirmationMode }));
  assert.throws(() => parseShop({ ...shop, shippingFeeVnd: "15000" }));
  assert.equal(supportHref("javascript:alert(1)", "zalo"), undefined);
  assert.equal(supportHref("https://user:secret@zalo.me/1", "zalo"), undefined);
  assert.equal(supportHref("0338825982", "phone"), "tel:0338825982");
});
test("HTTP reads preserve no-store/abort and requestId errors without interpreting HTML as data", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    requests.push({ url, init });
    return Response.json(
      { error: { code: "TEMPORARY_UNAVAILABLE", requestId: "request-1" } },
      { status: 503, headers: { "x-request-id": "request-1" } },
    );
  });
  await assert.rejects(
    publicGet("/prices"),
    (error) =>
      error instanceof PublicApiError &&
      error.requestId === "request-1" &&
      error.code === "TEMPORARY_UNAVAILABLE",
  );
  assert.equal(requests[0].url, "/api/v1/prices");
  assert.equal(requests[0].init.cache, "no-store");
  assert.equal(requests[0].init.credentials, "omit");
  assert.ok(requests[0].init.signal instanceof AbortSignal);
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("<html>bad gateway</html>", { status: 502 }),
  );
  await assert.rejects(publicGet("/shop"), (error) => error.code === "INVALID_RESPONSE");
});
test("catalog comparison fails for missing/extra/duplicate/unit/asset/revision drift", async () => {
  const revision = "a".repeat(40);
  const items = Array.from({ length: 9 }, (_, index) => ({
    sku: `sku-${index}`,
    unitLabel: "Pouch 100 g",
  }));
  const products = items.map(({ sku, unitLabel }) => ({
    id: sku,
    unitLabel,
    image: { src: `/images/products/${sku}-cutout.png` },
  }));
  const manifest = { schemaVersion: 1, backendRevision: revision, items };
  await checkCatalog(products, manifest, revision, async () => true);
  for (const changed of [
    products.slice(1),
    [...products, products[0]],
    [...products.slice(1), products[1]],
    [{ ...products[0], id: "other" }, ...products.slice(1)],
    [{ ...products[0], unitLabel: "wrong" }, ...products.slice(1)],
  ])
    await assert.rejects(checkCatalog(changed, manifest, revision, async () => true));
  await assert.rejects(checkCatalog(products, manifest, revision, async () => false));
  await assert.rejects(checkCatalog(products, manifest, "b".repeat(40), async () => true));
});
