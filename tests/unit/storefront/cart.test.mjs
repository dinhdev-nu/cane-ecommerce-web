import assert from "node:assert/strict";
import test from "node:test";
import { cartReducer, createCartState } from "../../../src/features/storefront/cart/store.ts";
import { getCartQuantity, getCartSummary, formatPrice } from "../../../src/features/storefront/cart/utils.ts";

test("repeated adds merge a product without mutating the earlier state", () => {
  const empty = createCartState();
  const first = cartReducer(empty, { type: "add", productId: "cane-tea" });
  const second = cartReducer(first, { type: "add", productId: "cane-tea" });
  assert.deepEqual(empty, []);
  assert.deepEqual(first, [{ productId: "cane-tea", quantity: 1 }]);
  assert.deepEqual(second, [{ productId: "cane-tea", quantity: 2 }]);
  assert.equal(getCartQuantity(second), 2);
});

test("zero quantity removes a line, invalid quantities do not corrupt it", () => {
  const state = [{ productId: "cane-candy", quantity: 2 }];
  for (const quantity of [-1, 1.5, NaN, Infinity]) {
    assert.equal(cartReducer(state, { type: "set-quantity", productId: "cane-candy", quantity }), state);
  }
  assert.deepEqual(cartReducer(state, { type: "set-quantity", productId: "cane-candy", quantity: 0 }), []);
  assert.deepEqual(cartReducer(state, { type: "remove", productId: "cane-candy" }), []);
});

test("the six priced Figma products total $109; unpriced items stay separate", () => {
  const prices = new Map([
    ["cane-juice-bottle", { priceCents: 1600 }],
    ["cane-tea", { priceCents: 2100 }],
    ["cane-candy", { priceCents: 1500 }],
    ["cane-syrup", { priceCents: 1900 }],
    ["cane-molasses", { priceCents: 2000 }],
    ["cane-vinegar", { priceCents: 1800 }],
    ["cane-juice-cup", { priceCents: null }],
  ]);
  const six = [...prices.keys()].slice(0, 6).map((productId) => ({ productId, quantity: 1 }));
  assert.deepEqual(getCartSummary(six, prices), { subtotalCents: 10900, unpricedQuantity: 0 });
  assert.equal(formatPrice(10900), "$109.00");
  assert.deepEqual(getCartSummary([...six, { productId: "cane-juice-cup", quantity: 2 }], prices), {
    subtotalCents: 10900,
    unpricedQuantity: 2,
  });
});

test("clear empties a cart, provider initial states are independent", () => {
  assert.notEqual(createCartState(), createCartState());
  assert.deepEqual(cartReducer([{ productId: "cane-tea", quantity: 3 }], { type: "clear" }), []);
});
