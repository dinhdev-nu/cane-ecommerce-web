import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { createCartStore } from "../../../src/features/storefront/cart/store.ts";

// Match the existing Node test setup: strip types and resolve app aliases only for imports.
const aliasHook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/"))
      return {
        url: new URL(`../../../src/${specifier.slice(2)}.ts`, import.meta.url).href,
        shortCircuit: true,
      };
    return nextResolve(specifier, context);
  },
});
let products, classicProducts;
try {
  ({ products } = await import("../../../src/features/storefront/catalog/catalog.ts"));
  ({ classicProducts } =
    await import("../../../src/app/(storefront)/_components/classic-products.ts"));
} finally {
  aliasHook.deregister();
}

const approvedSkus = [
  "cane-juice-bottle",
  "cane-juice-cup",
  "cane-tea",
  "cane-candy",
  "cane-syrup",
  "cane-molasses",
  "raw-cane-sugar",
  "whole-cane-sugar",
  "cane-vinegar",
];

const approvedUnits = [
  "Bottle 300 ml",
  "Cup 500 ml (with ice)",
  "Pouch 100 g",
  "Pouch 150 g",
  "Bottle 330 ml",
  "Jar 450 g",
  "Pouch 500 g",
  "Pouch 500 g",
  "Bottle 330 ml",
];

test("the runtime catalog keeps the nine approved SKUs and Products order without prices", async () => {
  assert.deepEqual(
    products.map(({ id }) => id),
    approvedSkus,
  );
  assert.deepEqual(
    products.map(({ unitLabel }) => unitLabel),
    approvedUnits,
    "Every SKU must retain its owner-approved sale unit",
  );
  for (const product of products) {
    assert.deepEqual(Object.keys(product).sort(), [
      "description",
      "format",
      "id",
      "image",
      "name",
      "unitLabel",
      "use",
    ]);
    assert.ok(product.name.trim());
    assert.ok(product.description.trim());
    assert.ok(product.unitLabel.trim());
    assert.ok(product.image.width > 0 && product.image.height > 0);
    await access(new URL(`../../../public${product.image.src}`, import.meta.url));
  }
});

test("every editorial Classics deep link identifies an existing catalog card", () => {
  assert.equal(classicProducts.length, 9);
  assert.deepEqual(new Set(classicProducts.map(({ id }) => id)), new Set(approvedSkus));
});

test("all catalog SKUs restore from the existing version-1 cart without price or metadata", async () => {
  const lines = approvedSkus.map((productId, index) => ({ productId, quantity: index + 1 }));
  let saved = JSON.stringify({ version: 1, state: { lines } });
  const storage = {
    getItem: () => saved,
    setItem: (_key, value) => {
      saved = value;
    },
    removeItem: () => {
      saved = null;
    },
  };
  const store = createCartStore(
    products.map(({ id }) => id),
    storage,
  );
  await store.persist.rehydrate();
  assert.deepEqual(store.getState().lines, lines);
  store.getState().actions.addItem("cane-juice-bottle");
  assert.deepEqual(JSON.parse(saved), {
    version: 1,
    state: { lines: lines.map((line, index) => (index === 0 ? { ...line, quantity: 2 } : line)) },
  });
});
