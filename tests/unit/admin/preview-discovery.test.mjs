import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (
      specifier.startsWith(".") &&
      !/\.[a-z]+$/.test(specifier) &&
      context.parentURL?.includes("/src/")
    )
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const { PreviewQueue } = await import("../../../src/features/admin/orders/preview-queue.ts");
const { OrderDiscovery } = await import("../../../src/features/admin/orders/discovery.ts");
const { changedSettings, groups } = await import("../../../src/features/admin/settings/types.ts");
hook.deregister();
const detail = {
  order: { recipient: { phone: "private", email: "private" } },
  items: [{ name: "Món fixture", quantity: 2, sku: "fixture", unitPriceVnd: 100 }],
  timeline: [{ note: "private" }],
};
test("viewport preview work is bounded and deduplicated; cache retains projections only", async () => {
  const queue = new PreviewQueue(2, 2);
  const finish = [];
  let active = 0,
    peak = 0,
    calls = 0;
  const run = () =>
    new Promise((resolve) => {
      calls++;
      active++;
      peak = Math.max(peak, active);
      finish.push(() => {
        active--;
        resolve(detail);
      });
    });
  const a = queue.request("a", run),
    same = queue.request("a", run),
    b = queue.request("b", run),
    c = queue.request("c", run);
  assert.equal(a, same);
  assert.equal(calls, 2);
  finish.shift()();
  await a;
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 3);
  finish.shift()();
  finish.shift()();
  await Promise.all([b, c]);
  assert.equal(peak, 2);
  assert.deepEqual(queue.get("c"), [{ name: "Món fixture", quantity: 2 }]);
  assert.ok(!JSON.stringify(queue.get("c")).includes("private"));
  assert.equal(queue.get("a"), undefined);
});
test("drawer priority cancels duplicate preview; session clear rejects stale responses", async () => {
  const queue = new PreviewQueue(1);
  let resolve;
  let observed;
  const pending = queue.request("a", (signal) => {
    observed = signal;
    return new Promise((done) => {
      resolve = done;
    });
  });
  let ran = false;
  const waiting = queue.request("b", async () => {
    ran = true;
    return detail;
  });
  queue.prioritizeDrawer("b");
  assert.equal(await waiting, null);
  assert.equal(ran, false);
  queue.clear();
  assert.equal(observed.aborted, true);
  resolve(detail);
  assert.equal(await pending, null);
  assert.equal(queue.get("a"), undefined);
});
test("first poll is silent, unfiltered new IDs dedup across filter/remount, reset starts a new baseline", () => {
  const tracker = new OrderDiscovery();
  assert.deepEqual(tracker.observe(["a", "b"]), []);
  assert.deepEqual(tracker.observe(["c", "a"]), ["c"]);
  assert.deepEqual(tracker.observe(["b", "c", "a"]), []);
  assert.deepEqual(tracker.observe(["d", "d"]), ["d"]);
  tracker.clear();
  assert.deepEqual(tracker.observe(["d", "e"]), []);
});
test("settings changes preserve false/zero/null and send only changed keys in the selected group", () => {
  const before = {
    store: { name: "shop", address: "fixture", openingHours: "fixture", pickupGuidance: "fixture" },
    accepting_orders: true,
    shipping_fee_vnd: 15000,
    free_ship_threshold_vnd: null,
    delivery_zones: [{ wardCode: "fixture", name: "fixture", allowNear: false }],
  };
  const after = { ...before, accepting_orders: false, store: null, shipping_fee_vnd: 0 };
  assert.deepEqual(changedSettings(before, after, "store"), {
    store: null,
    accepting_orders: false,
  });
  assert.deepEqual(changedSettings(before, after, "delivery"), { shipping_fee_vnd: 0 });
  assert.deepEqual(changedSettings(before, structuredClone(before), "store"), {});
  assert.equal(new Set(Object.values(groups).flatMap((group) => group.keys)).size, 16);
});
