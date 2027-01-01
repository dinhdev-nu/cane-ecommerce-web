import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { runInNewContext } from "node:vm";
import test from "node:test";
import { documentTransitionKey } from "../../../src/lib/motion/document-transition.ts";
import {
  completeReloadScroll,
  resetReloadScroll,
  restoreReloadScrollHistory,
  RELOAD_SCROLL_READY_EVENT,
  RELOAD_SCROLL_RESET_EVENT,
} from "../../../src/lib/motion/reload-scroll.ts";

const dependency = new URL("../../../src/lib/motion/document-transition.ts", import.meta.url).href;
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./document-transition") return { url: dependency, shortCircuit: true };
    if (specifier === "./reload-scroll")
      return {
        url: new URL("../../../src/lib/motion/reload-scroll.ts", import.meta.url).href,
        shortCircuit: true,
      };
    return nextResolve(specifier, context);
  },
});
let storefrontPrepaintScript;
try {
  ({ storefrontPrepaintScript } = await import("../../../src/lib/motion/prepaint-script.ts"));
} finally {
  hook.deregister();
}

function prepaint({
  saved = null,
  pathname = "/contact",
  reduce = false,
  storageBlocked = false,
  introReady = false,
  navigation = "navigate",
  hash = "",
  search = "",
  restoration = "auto",
  readyState = "loading",
} = {}) {
  const now = 100000;
  const attributes = new Map();
  const storage = new Map(saved === null ? [] : [[documentTransitionKey, saved]]);
  const events = [];
  const listeners = new Map();
  const frames = [];
  const location = { pathname, hash, search };
  const history = {
    scrollRestoration: restoration,
    state: { router: "preserve" },
    replaceState(state, _title, url) {
      this.state = state;
      this.replacedUrl = url;
      location.hash = "";
    },
  };
  const scroll = { top: 3384, left: 0 };
  let watchdog;
  runInNewContext(storefrontPrepaintScript, {
    window: {
      location,
      performance: { getEntriesByType: () => (navigation ? [{ type: navigation }] : []) },
      history,
      scrollTo: ({ top, left }) => Object.assign(scroll, { top, left }),
      addEventListener: (name, callback, options) => listeners.set(name, { callback, options }),
      requestAnimationFrame: (callback) => frames.push(callback),
      matchMedia: () => ({ matches: reduce }),
      sessionStorage: {
        getItem(key) {
          if (storageBlocked) throw new Error("Storage denied");
          return storage.get(key) ?? null;
        },
        removeItem: (key) => storage.delete(key),
      },
    },
    document: {
      readyState,
      documentElement: {
        setAttribute: (name, value) => attributes.set(name, value),
        removeAttribute: (name) => attributes.delete(name),
        hasAttribute: (name) => attributes.has(name),
        getAttribute: (name) => attributes.get(name) ?? null,
      },
      querySelector: () => (introReady ? {} : null),
      dispatchEvent: (event) => events.push(event.type),
    },
    Date: { now: () => now },
    Event: class {
      constructor(type) {
        this.type = type;
      }
    },
    setTimeout: (callback) => {
      watchdog = callback;
    },
  });
  return { attributes, storage, events, watchdog, listeners, frames, history, scroll };
}

test("reload disables browser restoration until pageshow without a late scroll reset", () => {
  const result = prepaint({ navigation: "reload" });
  assert.equal(result.scroll.top, 0);
  assert.equal(result.history.scrollRestoration, "manual");
  assert.equal(result.attributes.get("data-initial-intro"), "pending");
  assert.equal(result.attributes.get("data-reload-scroll"), "pending");
  // The intro can finish before below-the-fold assets. Do not yank later user scrolling.
  result.scroll.top = 120;
  const pageShow = result.listeners.get("pageshow");
  assert.equal(pageShow.options.once, true);
  pageShow.callback();
  result.frames.forEach((frame) => frame());
  assert.equal(result.scroll.top, 120);
  assert.equal(result.history.scrollRestoration, "auto");
  assert.ok(result.events.includes(RELOAD_SCROLL_READY_EVENT));
});

test("reload also resets with reduced motion and preserves router-owned restoration", () => {
  const result = prepaint({ navigation: "reload", reduce: true, restoration: "manual" });
  assert.equal(result.scroll.top, 0);
  assert.equal(result.attributes.has("data-initial-intro"), false);
  result.listeners.get("pageshow").callback();
  result.frames.forEach((frame) => frame());
  assert.equal(result.history.scrollRestoration, "manual");
});

test("a reload script running after pageshow resets without a stale event listener", () => {
  const result = prepaint({ navigation: "reload", readyState: "complete" });
  assert.equal(result.scroll.top, 0);
  assert.equal(result.listeners.has("pageshow"), false);
  assert.equal(result.history.scrollRestoration, "auto");
});

test("a pending pageshow cannot overwrite history mode after route navigation consumed the reload", () => {
  const result = prepaint({ navigation: "reload" });
  result.attributes.delete("data-reload-scroll-restoration");
  result.scroll.top = 240;
  result.history.scrollRestoration = "manual";
  result.listeners.get("pageshow").callback();
  result.frames.forEach((frame) => frame());
  assert.equal(result.history.scrollRestoration, "manual");
  assert.equal(result.scroll.top, 240);
  assert.deepEqual(result.events, []);
});

test("reload removes an anchor while preserving the path, query and router history state", () => {
  const result = prepaint({
    navigation: "reload",
    pathname: "/",
    search: "?preview=1",
    hash: "#classics",
  });
  assert.equal(result.scroll.top, 0);
  assert.equal(result.history.replacedUrl, "/?preview=1");
  assert.deepEqual(result.history.state, { router: "preserve" });
});

test("reload preserves a private guest order fragment while still resetting scroll", () => {
  for (const pathname of ["/orders/view", "/en/orders/view"]) {
    const result = prepaint({
      navigation: "reload",
      pathname,
      hash: "#t=mock.private.token",
    });
    assert.equal(result.history.replacedUrl, undefined);
    assert.equal(result.scroll.top, 0);
    assert.equal(result.history.scrollRestoration, "manual");
  }
});

test("ordinary navigation, browser history and fresh explicit anchors retain their scroll behavior", () => {
  for (const options of [
    { navigation: "navigate" },
    { navigation: "back_forward" },
    { navigation: null },
    { navigation: "navigate", hash: "#classics" },
  ]) {
    const result = prepaint(options);
    assert.equal(result.scroll.top, 3384);
    assert.equal(result.history.scrollRestoration, "auto");
    assert.equal(result.listeners.has("pageshow"), false);
  }
});

test("runtime resets synchronize the scroller only until intro reveal", () => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const dataset = { reloadScroll: "pending", reloadScrollRestoration: "auto" };
  let top = 3384;
  const events = [];
  globalThis.document = {
    documentElement: { dataset },
    dispatchEvent: (event) => events.push(event.type),
  };
  globalThis.window = {
    scrollTo: (options) => {
      top = options.top;
    },
  };
  try {
    resetReloadScroll();
    assert.equal(top, 0);
    top = 3384;
    completeReloadScroll();
    assert.equal(top, 0);
    top = 120;
    completeReloadScroll();
    assert.equal(top, 120);
    assert.deepEqual(events, [RELOAD_SCROLL_RESET_EVENT, RELOAD_SCROLL_RESET_EVENT]);
    const restored = [];
    restoreReloadScrollHistory((mode) => restored.push(mode));
    assert.deepEqual(restored, []);
    dataset.reloadScrollReady = "true";
    restoreReloadScrollHistory((mode) => restored.push(mode));
    assert.deepEqual(restored, ["auto"]);
    assert.equal(dataset.reloadScrollRestoration, undefined);
  } finally {
    globalThis.document = previousDocument;
    globalThis.window = previousWindow;
  }
});

test("navigation restores the animation library's history mode even before pageshow", () => {
  const previousDocument = globalThis.document;
  const dataset = { reloadScrollRestoration: "auto" };
  const restored = [];
  globalThis.document = { documentElement: { dataset } };
  try {
    restoreReloadScrollHistory((mode) => restored.push(mode), true);
    restoreReloadScrollHistory((mode) => restored.push(mode), true);
    assert.deepEqual(restored, ["auto"]);
    assert.equal(dataset.reloadScrollRestoration, undefined);
  } finally {
    globalThis.document = previousDocument;
  }
});

test("ordinary document loads keep the existing initial intro gate", () => {
  const { attributes } = prepaint();
  assert.equal(attributes.get("data-initial-intro"), "pending");
  assert.equal(attributes.get("data-storefront-motion"), "pending");
  assert.equal(attributes.has("data-storefront-handoff"), false);
});

test("a fresh matching 404 handoff holds entrances without replaying intro", () => {
  const result = prepaint({
    saved: JSON.stringify({ pathname: "/contact", href: "/contact", createdAt: 99000 }),
  });
  assert.equal(result.attributes.has("data-initial-intro"), false);
  assert.equal(result.attributes.get("data-route-motion-hold"), "/contact");
  assert.equal(result.attributes.get("data-storefront-handoff"), "/contact");
  assert.equal(result.storage.has(documentTransitionKey), false);
});

test("expired, future, mismatched and malformed handoffs cannot skip a fresh intro", () => {
  for (const saved of [
    JSON.stringify({ pathname: "/contact", href: "/contact", createdAt: 84999 }),
    JSON.stringify({ pathname: "/contact", href: "/contact", createdAt: 100001 }),
    JSON.stringify({ pathname: "/products", href: "/contact", createdAt: 99000 }),
    JSON.stringify({ pathname: "/contact", href: "/contact?wrong=1", createdAt: 99000 }),
    JSON.stringify({ pathname: "/contact", href: "/contact#wrong", createdAt: 99000 }),
    JSON.stringify({ pathname: "/contact", href: "/contact", createdAt: "99000" }),
    "{bad JSON",
  ]) {
    const result = prepaint({ saved });
    assert.equal(result.attributes.get("data-initial-intro"), "pending", saved);
    assert.equal(result.attributes.has("data-route-motion-hold"), false, saved);
    assert.equal(result.storage.has(documentTransitionKey), false, saved);
  }
});

test("reduced motion consumes a handoff but preserves its destination until hydration", () => {
  const { attributes, storage } = prepaint({
    reduce: true,
    saved: JSON.stringify({ pathname: "/contact", href: "/contact", createdAt: 99000 }),
  });
  assert.equal(attributes.has("data-initial-intro"), false);
  assert.equal(attributes.get("data-storefront-handoff"), "/contact");
  assert.equal(attributes.get("data-route-motion-hold"), "/contact");
  assert.equal(storage.has(documentTransitionKey), false);
});

test("blocked storage falls back to the normal intro without throwing", () => {
  assert.equal(prepaint({ storageBlocked: true }).attributes.get("data-initial-intro"), "pending");
});

test("the watchdog uncovers a handoff if the destination bundle never hydrates", () => {
  const result = prepaint({
    saved: JSON.stringify({
      pathname: "/contact",
      href: "/contact",
      targetId: "contact-email",
      createdAt: 99000,
    }),
  });
  result.watchdog();
  assert.equal(result.attributes.has("data-storefront-motion"), false);
  assert.equal(result.attributes.has("data-storefront-handoff"), false);
  assert.equal(result.attributes.has("data-route-motion-hold"), false);
  assert.equal(result.attributes.has("data-storefront-scroll-target"), false);
  assert.deepEqual(result.events, ["storefront:route-motion-release"]);
});

test("the watchdog releases a missing intro bundle but never releases a later route", () => {
  const stalled = prepaint();
  stalled.watchdog();
  assert.equal(stalled.attributes.has("data-initial-intro"), false);
  assert.deepEqual(stalled.events, ["storefront:route-motion-release"]);

  const completed = prepaint();
  completed.attributes.delete("data-initial-intro");
  completed.attributes.set("data-route-motion-hold", "/products");
  completed.watchdog();
  assert.deepEqual(completed.events, []);
  assert.equal(completed.attributes.get("data-route-motion-hold"), "/products");
});

test("a clean section destination survives the document boundary without adding a fragment", () => {
  const { attributes } = prepaint({
    pathname: "/",
    saved: JSON.stringify({ pathname: "/", href: "/", targetId: "pure", createdAt: 99000 }),
  });
  assert.equal(attributes.get("data-storefront-scroll-target"), "pure");
  assert.equal(attributes.has("data-initial-intro"), false);
});

test("the existing watchdog preserves a running hydrated intro", () => {
  const result = prepaint({ introReady: true });
  result.watchdog();
  assert.equal(result.attributes.get("data-initial-intro"), "pending");
  assert.equal(result.attributes.has("data-storefront-motion"), false);
  assert.deepEqual(result.events, []);
});
