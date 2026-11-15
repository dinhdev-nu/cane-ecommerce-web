import assert from "node:assert/strict";
import test from "node:test";
import {
  cartReducer,
  createCartState,
  createCartStore,
} from "../../../src/features/storefront/cart/store.ts";
import { getCartQuantity } from "../../../src/features/storefront/cart/utils.ts";

test("repeated adds merge a product without mutating the earlier state", () => {
  const empty = createCartState();
  const first = cartReducer(empty, { type: "add", productId: "cane-tea" });
  const second = cartReducer(first, { type: "add", productId: "cane-tea" });
  assert.deepEqual(empty, []);
  assert.deepEqual(first, [{ productId: "cane-tea", quantity: 1 }]);
  assert.deepEqual(second, [{ productId: "cane-tea", quantity: 2 }]);
  assert.equal(getCartQuantity(second), BigInt(2));
});

test("derived cart count stays exact when valid line quantities exceed the safe total", () => {
  assert.equal(getCartQuantity([]), BigInt(0));
  const lines = [
    { productId: "cane-tea", quantity: Number.MAX_SAFE_INTEGER },
    { productId: "cane-candy", quantity: 2 },
  ];
  assert.equal(getCartQuantity(lines).toString(), "9007199254740993");
});

test("zero quantity removes a line, invalid quantities do not corrupt it", () => {
  const state = [{ productId: "cane-candy", quantity: 2 }];
  for (const quantity of [-1, 1.5, NaN, Infinity]) {
    assert.equal(
      cartReducer(state, {
        type: "set-quantity",
        productId: "cane-candy",
        quantity,
      }),
      state,
    );
  }
  assert.deepEqual(
    cartReducer(state, {
      type: "set-quantity",
      productId: "cane-candy",
      quantity: 0,
    }),
    [],
  );
  assert.deepEqual(cartReducer(state, { type: "remove", productId: "cane-candy" }), []);
});

test("clear empties a cart, provider initial states are independent", () => {
  assert.notEqual(createCartState(), createCartState());
  assert.deepEqual(cartReducer([{ productId: "cane-tea", quantity: 3 }], { type: "clear" }), []);
});

function memoryStorage(initial = null) {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next;
    },
    removeItem: () => {
      value = null;
    },
  };
}

test("Zustand instances are independent, and reload only restores cart lines", async () => {
  const storage = memoryStorage();
  const first = createCartStore(["cane-tea"], storage);
  first.getState().actions.addItem("cane-tea");
  first.getState().actions.addItem("cane-tea");
  first.getState().actions.addItem("unknown");
  assert.deepEqual(JSON.parse(storage.getItem()).state, {
    lines: [{ productId: "cane-tea", quantity: 2 }],
  });
  const reload = createCartStore(["cane-tea"], storage);
  assert.deepEqual(reload.getState().lines, []); // The server and first client render agree.
  await reload.persist.rehydrate();
  assert.deepEqual(reload.getState().lines, [{ productId: "cane-tea", quantity: 2 }]);
  assert.equal(reload.getState().feedback, null);
  reload.getState().actions.clearCart();
  assert.equal(first.getState().lines[0].quantity, 2);
});

test("stored data is validated and duplicate product IDs are merged", async () => {
  const storage = memoryStorage(
    JSON.stringify({
      version: 1,
      state: {
        lines: [
          { productId: "cane-tea", quantity: 2 },
          { productId: "cane-tea", quantity: 1 },
          { productId: "unknown", quantity: 4 },
          { productId: "cane-candy", quantity: -1 },
          { productId: "cane-candy", quantity: 0.5 },
          { productId: "cane-candy", quantity: "2" },
          null,
        ],
        actions: "untrusted",
        feedback: { productId: "cane-tea", sequence: 1 },
      },
    }),
  );
  const store = createCartStore(["cane-tea", "cane-candy"], storage);
  await store.persist.rehydrate();
  assert.deepEqual(store.getState().lines, [{ productId: "cane-tea", quantity: 3 }]);
  assert.equal(store.getState().feedback, null);
  store.getState().actions.addItem("cane-candy");
  assert.equal(store.getState().lines.length, 2);
});

test("malformed JSON or unavailable storage leaves an operational in-memory cart", async () => {
  for (const storage of [
    memoryStorage("{broken"),
    {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {},
    },
  ]) {
    const store = createCartStore(["cane-tea"], storage);
    await store.persist.rehydrate();
    store.getState().actions.addItem("cane-tea");
    assert.deepEqual(store.getState().lines, [{ productId: "cane-tea", quantity: 1 }]);
  }
});

test("stale feedback cleanup cannot remove the latest add announcement", () => {
  const store = createCartStore(["cane-tea"], memoryStorage());
  store.getState().actions.addItem("cane-tea");
  const old = store.getState().feedback.sequence;
  store.getState().actions.addItem("cane-tea");
  store.getState().actions.dismissFeedback(old);
  assert.equal(store.getState().feedback.sequence, old + 1);
});
