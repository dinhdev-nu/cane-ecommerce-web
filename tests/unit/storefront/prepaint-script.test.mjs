import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { runInNewContext } from "node:vm";
import test from "node:test";
import { documentTransitionKey } from "../../../src/lib/motion/document-transition.ts";

const dependency = new URL("../../../src/lib/motion/document-transition.ts", import.meta.url).href;
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./document-transition") return { url: dependency, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});
let storefrontPrepaintScript;
try {
  ({ storefrontPrepaintScript } = await import("../../../src/lib/motion/prepaint-script.ts"));
} finally {
  hook.deregister();
}

function prepaint({ saved = null, pathname = "/contact", reduce = false, storageBlocked = false, introReady = false } = {}) {
  const now = 100000;
  const attributes = new Map();
  const storage = new Map(saved === null ? [] : [[documentTransitionKey, saved]]);
  const events = [];
  let watchdog;
  runInNewContext(storefrontPrepaintScript, {
    window: {
      location: { pathname },
      matchMedia: () => ({ matches: reduce }),
      sessionStorage: {
        getItem(key) {
          if (storageBlocked) throw new Error("Storage denied");
          return storage.get(key) ?? null;
        },
        removeItem: key => storage.delete(key),
      },
    },
    document: {
      documentElement: {
        setAttribute: (name, value) => attributes.set(name, value),
        removeAttribute: name => attributes.delete(name),
        hasAttribute: name => attributes.has(name),
      },
      querySelector: () => introReady ? {} : null,
      dispatchEvent: event => events.push(event.type),
    },
    Date: { now: () => now },
    Event: class { constructor(type) { this.type = type; } },
    setTimeout: callback => { watchdog = callback; },
  });
  return { attributes, storage, events, watchdog };
}

test("ordinary document loads keep the existing initial intro gate", () => {
  const { attributes } = prepaint();
  assert.equal(attributes.get("data-initial-intro"), "pending");
  assert.equal(attributes.get("data-storefront-motion"), "pending");
  assert.equal(attributes.has("data-storefront-handoff"), false);
});

test("a fresh matching 404 handoff holds entrances without replaying intro", () => {
  const result = prepaint({ saved: JSON.stringify({ pathname: "/contact", createdAt: 99000 }) });
  assert.equal(result.attributes.has("data-initial-intro"), false);
  assert.equal(result.attributes.get("data-route-motion-hold"), "/contact");
  assert.equal(result.attributes.get("data-storefront-handoff"), "/contact");
  assert.equal(result.storage.has(documentTransitionKey), false);
});

test("expired, future, mismatched and malformed handoffs cannot skip a fresh intro", () => {
  for (const saved of [
    JSON.stringify({ pathname: "/contact", createdAt: 84999 }),
    JSON.stringify({ pathname: "/contact", createdAt: 100001 }),
    JSON.stringify({ pathname: "/products", createdAt: 99000 }),
    JSON.stringify({ pathname: "/contact", createdAt: "99000" }),
    "{bad JSON",
  ]) {
    const result = prepaint({ saved });
    assert.equal(result.attributes.get("data-initial-intro"), "pending", saved);
    assert.equal(result.attributes.has("data-route-motion-hold"), false, saved);
    assert.equal(result.storage.has(documentTransitionKey), false, saved);
  }
});

test("reduced motion consumes a handoff and leaves the complete static page available", () => {
  const { attributes, storage } = prepaint({
    reduce: true,
    saved: JSON.stringify({ pathname: "/contact", createdAt: 99000 }),
  });
  assert.equal(attributes.has("data-initial-intro"), false);
  assert.equal(attributes.has("data-storefront-handoff"), false);
  assert.equal(attributes.has("data-route-motion-hold"), false);
  assert.equal(storage.has(documentTransitionKey), false);
});

test("blocked storage falls back to the normal intro without throwing", () => {
  assert.equal(prepaint({ storageBlocked: true }).attributes.get("data-initial-intro"), "pending");
});

test("the watchdog uncovers a handoff if the destination bundle never hydrates", () => {
  const result = prepaint({ saved: JSON.stringify({ pathname: "/contact", createdAt: 99000 }) });
  result.watchdog();
  assert.equal(result.attributes.has("data-storefront-motion"), false);
  assert.equal(result.attributes.has("data-storefront-handoff"), false);
  assert.equal(result.attributes.has("data-route-motion-hold"), false);
  assert.ok(result.events.includes("storefront:route-motion-release"));
});

test("the existing watchdog preserves a running hydrated intro", () => {
  const result = prepaint({ introReady: true });
  result.watchdog();
  assert.equal(result.attributes.get("data-initial-intro"), "pending");
  assert.equal(result.attributes.has("data-storefront-motion"), false);
  assert.deepEqual(result.events, []);
});
