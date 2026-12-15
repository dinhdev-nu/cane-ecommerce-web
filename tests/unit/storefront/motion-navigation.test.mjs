import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import {
  getActiveScrollTarget,
  updateScrollHistory,
} from "../../../src/components/storefront/motion/scroll/navigation-scroll.ts";
import { getReadyDestinationPage } from "../../../src/components/storefront/motion/transition/page-readiness.ts";

// Node's type stripping does not resolve the app's TypeScript path aliases.
// Resolve the helpers' dependencies, then remove the hook after import.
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
let getTransitionAnchor;
let shouldCancelQueuedTransition;
let getStorefrontNavigation;
let hiddenTransitionWave, isStorefrontMotionPath, normalizeMotionPathname, transitionWavePath;
try {
  ({ hiddenTransitionWave, isStorefrontMotionPath, normalizeMotionPathname, transitionWavePath } =
    await import("../../../src/lib/motion/transition-config.ts"));
  ({ getTransitionAnchor, shouldCancelQueuedTransition, getStorefrontNavigation } =
    await import("../../../src/components/storefront/motion/transition/transition-navigation.ts"));
} finally {
  aliasHook.deregister();
}

const home = "https://cane.test/";
const products = "https://cane.test/products";
const contact = "https://cane.test/contact";

test("cross-page storefront destinations preserve search and href spelling", () => {
  for (const [href, expectedHref] of [
    ["/products", "/products"],
    ["/products?sort=new", "/products?sort=new"],
    ["https://cane.test/products/", "/products/"],
    ["products?size=2", "/products?size=2"],
  ]) {
    assert.deepEqual(getStorefrontNavigation(href, home), {
      kind: "route",
      destination: { href: expectedHref, pathname: "/products" },
    });
  }
  assert.deepEqual(getStorefrontNavigation("/", products), {
    kind: "route",
    destination: { href: "/", pathname: "/" },
  });
  assert.deepEqual(getStorefrontNavigation("/?from=products", products), {
    kind: "route",
    destination: { href: "/?from=products", pathname: "/" },
  });
});

test("English storefront links retain their prefix during navigation", () => {
  assert.deepEqual(getStorefrontNavigation("/en/products", home + "en"), {
    kind: "route",
    destination: { href: "/en/products", pathname: "/en/products" },
  });
  assert.equal(isStorefrontMotionPath("/en/privacy"), true);
  assert.equal(isStorefrontMotionPath("/en/orders/view"), false);
  assert.equal(isStorefrontMotionPath("/energy"), false);
});

test("same-path searches, trailing slashes and anchors bypass curtains", () => {
  for (const href of ["/", "/?q=x", "#main"])
    assert.notEqual(getStorefrontNavigation(href, home)?.kind, "route", href);
  for (const href of ["/products/", "/products?q=1", "#main"])
    assert.notEqual(getStorefrontNavigation(href, `${products}?q=2`)?.kind, "route", href);
});

test("other origins, protocols and malformed URLs bypass curtains", () => {
  for (const href of [
    "https://elsewhere.test/products",
    "//elsewhere.test/products",
    "http://cane.test/products",
    "https://cane.test:8443/products",
    "mailto:test@cane.test",
    "javascript:alert(1)",
    "tel:123",
    "http://[",
  ])
    assert.equal(getStorefrontNavigation(href, home), null, href);
  assert.equal(getStorefrontNavigation("/products", "invalid base URL"), null);
});

test("Contact participates in curtains while its own query and anchors bypass them", () => {
  for (const source of [home, products]) {
    assert.deepEqual(getStorefrontNavigation("/contact?from=menu", source), {
      kind: "route",
      destination: { href: "/contact?from=menu", pathname: "/contact" },
    });
  }
  assert.deepEqual(getStorefrontNavigation("/products", contact), {
    kind: "route",
    destination: { href: "/products", pathname: "/products" },
  });
  for (const href of ["/contact/", "/contact?draft=1", "#contact-email"])
    assert.notEqual(getStorefrontNavigation(href, contact)?.kind, "route", href);
  assert.equal(shouldCancelQueuedTransition("#contact-email", contact), true);
});

test("both source and destination must belong to supported storefront routes", () => {
  for (const href of ["/admin", "/orders/view", "/products/one", "/Products"])
    assert.equal(getStorefrontNavigation(href, home), null, href);
  for (const source of ["/admin", "/orders/view", "/products/one"])
    assert.equal(getStorefrontNavigation("/", `https://cane.test${source}`), null, source);
});

test("an explicit 404 source can return through curtains only to known storefront routes", () => {
  const missing = "https://cane.test/a/missing-page";
  assert.equal(getStorefrontNavigation("/contact", missing), null);
  for (const href of ["/", "/products", "/contact", "/story"])
    assert.deepEqual(getStorefrontNavigation(href, missing, { sourceIsNotFound: true }), {
      kind: "route",
      destination: { href, pathname: href },
    });
  for (const href of ["/admin", "/another-missing-page", "https://elsewhere.test/products"])
    assert.equal(getStorefrontNavigation(href, missing, { sourceIsNotFound: true }), null, href);
});

test("same-page, search and hash choices cancel an obsolete queued route", () => {
  for (const href of ["/", "/?q=x", "#main", "/#pure", "/products#main"])
    assert.equal(shouldCancelQueuedTransition(href, home), true, href);
  for (const href of ["/products/", "/products?q=1", "#main", "/#pure"])
    assert.equal(shouldCancelQueuedTransition(href, products), true, href);
  for (const href of [
    "https://elsewhere.test/#main",
    "mailto:test@cane.test",
    "javascript:alert(1)",
    "http://[",
  ])
    assert.equal(shouldCancelQueuedTransition(href, home), false, href);
});

test("editorial sections use the same clean destination from Home, other pages and 404", () => {
  for (const section of ["classics", "pure", "takeAway"]) {
    assert.deepEqual(getStorefrontNavigation(`/#${section}`, home, { section }), {
      kind: "scroll",
      destination: { pathname: "/", targetId: section, href: "/", history: "replace" },
    });
    for (const source of [products, contact, "https://cane.test/missing"]) {
      assert.deepEqual(
        getStorefrontNavigation(`/#${section}`, source, { section, sourceIsNotFound: true }),
        { kind: "route", destination: { pathname: "/", targetId: section, href: "/" } },
      );
    }
  }
});

test("genuine deep links preserve their fragment and decode the active scroll target", () => {
  assert.deepEqual(getStorefrontNavigation("/products#cane-juice-cup", home), {
    kind: "route",
    destination: {
      pathname: "/products",
      href: "/products#cane-juice-cup",
      targetId: "cane-juice-cup",
    },
  });
  assert.deepEqual(getStorefrontNavigation("#main", products), {
    kind: "scroll",
    destination: {
      pathname: "/products",
      href: "/products#main",
      targetId: "main",
      history: "push",
    },
  });
  assert.equal(getStorefrontNavigation("/#%E0%A4", products), null);
  assert.equal(getStorefrontNavigation("/#%E1%BA%A3nh", products).destination.targetId, "ảnh");
  assert.equal(
    getStorefrontNavigation("/#pure", home, { section: "different" }).destination.href,
    "/#pure",
  );
});

test("an explicit Home control scrolls to the top and removes a stale fragment", () => {
  assert.deepEqual(getStorefrontNavigation("/", `${home}#pure`, { top: true }), {
    kind: "scroll",
    destination: { pathname: "/", href: "/", history: "replace" },
  });
  assert.equal(getStorefrontNavigation("/products?q=2#main", `${products}?q=1`), null);
});

test("scroll lookup excludes retained, hidden and unready route DOM", () => {
  const target = (id, visible) => ({ id, getClientRects: () => (visible ? [{}] : []) });
  const page = (pathname, ready, visible, targets = []) => ({
    ...target("main", visible),
    dataset: { pagePath: pathname, motionReady: ready ? "true" : "false" },
    querySelectorAll: () => targets,
  });
  const expected = target("pure", true);
  const active = page("/", true, true, [target("pure", false), expected]);
  assert.equal(
    getReadyDestinationPage("/", [
      page("/", true, false),
      page("/", false, true),
      page("/products", true, true),
      active,
    ]),
    active,
  );
  assert.equal(getActiveScrollTarget(active, "pure"), expected);
  assert.equal(getActiveScrollTarget(active, "main"), active);
  assert.equal(getActiveScrollTarget(active), active);
  assert.equal(getActiveScrollTarget(active, "missing"), undefined);
});

test("anchor history preserves Next router state and does not duplicate the current URL", () => {
  const previous = globalThis.window;
  const calls = [];
  const state = { __NA: true, tree: { preserved: true } };
  globalThis.window = {
    location: { href: `${home}#pure` },
    history: {
      state,
      replaceState: (...args) => calls.push(["replace", ...args]),
      pushState: (...args) => calls.push(["push", ...args]),
    },
  };
  try {
    updateScrollHistory({ pathname: "/", href: "/#pure", history: "push" });
    updateScrollHistory({ pathname: "/", href: "/", history: "replace" });
    updateScrollHistory({ pathname: "/", href: "/#main", history: "push" });
    assert.deepEqual(calls, [
      ["replace", state, "", "/"],
      ["push", state, "", "/#main"],
    ]);
  } finally {
    globalThis.window = previous;
  }
});

test("pathname normalization only removes trailing separators", () => {
  for (const [input, expected] of [
    ["/", "/"],
    ["/products/", "/products"],
    ["/products///", "/products"],
    ["/products/one/", "/products/one"],
    ["/Products/", "/Products"],
  ])
    assert.equal(normalizeMotionPathname(input), expected);
  for (const path of ["/", "/products", "/products/", "/contact", "/contact/"])
    assert.equal(isStorefrontMotionPath(path), true, path);
  for (const path of ["/admin", "/products/one", "/Products", "/products?sort=new"])
    assert.equal(isStorefrontMotionPath(path), false, path);
});

function anchorFixture(overrides = {}) {
  const attributes = new Set();
  const anchor = {
    target: "",
    hasAttribute: (name) => attributes.has(name),
    relList: { contains: () => false },
    ...overrides,
  };
  return { anchor, attributes };
}

function withElementFixture(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "Element");
  class ElementFixture {
    constructor(anchor) {
      this.anchor = anchor;
    }
    closest() {
      return this.anchor;
    }
  }
  Object.defineProperty(globalThis, "Element", {
    value: ElementFixture,
    configurable: true,
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "Element", original);
    else delete globalThis.Element;
  });
  return (anchor, overrides = {}) => ({
    target: new ElementFixture(anchor),
    defaultPrevented: false,
    button: 0,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    ...overrides,
  });
}

test("only an unmodified primary click can select a transition anchor", (t) => {
  const eventFor = withElementFixture(t);
  const { anchor } = anchorFixture();
  assert.equal(getTransitionAnchor(eventFor(anchor)), anchor);
  for (const key of ["defaultPrevented", "metaKey", "ctrlKey", "altKey", "shiftKey"])
    assert.equal(getTransitionAnchor(eventFor(anchor, { [key]: true })), null, key);
  for (const button of [1, 2])
    assert.equal(getTransitionAnchor(eventFor(anchor, { button })), null);
  assert.equal(getTransitionAnchor(eventFor(null)), null);
  assert.equal(getTransitionAnchor(eventFor(anchor, { target: null })), null);
});

test("download, external targets and explicit transition opt-outs stay native", (t) => {
  const eventFor = withElementFixture(t);
  const { anchor, attributes } = anchorFixture();
  for (const attribute of ["download", "data-transition-ignore", "data-transition-skip"]) {
    attributes.add(attribute);
    assert.equal(getTransitionAnchor(eventFor(anchor)), null, attribute);
    attributes.clear();
  }
  for (const target of ["_blank", "_parent", "_top", "preview"]) {
    anchor.target = target;
    assert.equal(getTransitionAnchor(eventFor(anchor)), null, target);
  }
  anchor.target = "_self";
  assert.equal(getTransitionAnchor(eventFor(anchor)), anchor);
  anchor.target = "";
  anchor.relList.contains = (token) => token === "external";
  assert.equal(getTransitionAnchor(eventFor(anchor)), null);
});

test("an earlier hash handler or opt-out can cancel without intercepting native navigation", (t) => {
  const eventFor = withElementFixture(t);
  const { anchor, attributes } = anchorFixture({ href: `${home}#pure` });
  const handledHash = eventFor(anchor, { defaultPrevented: true });
  assert.equal(getTransitionAnchor(handledHash), null);
  assert.equal(getTransitionAnchor(handledHash, { forCancellation: true }), anchor);
  assert.equal(shouldCancelQueuedTransition(anchor.href, home), true);
  for (const attribute of ["data-transition-ignore", "data-transition-skip"]) {
    attributes.add(attribute);
    assert.equal(getTransitionAnchor(eventFor(anchor)), null);
    assert.equal(getTransitionAnchor(eventFor(anchor), { forCancellation: true }), anchor);
    attributes.clear();
  }
  for (const key of ["metaKey", "ctrlKey", "altKey", "shiftKey"])
    assert.equal(
      getTransitionAnchor(eventFor(anchor, { [key]: true }), { forCancellation: true }),
      null,
      key,
    );
  attributes.add("download");
  assert.equal(getTransitionAnchor(eventFor(anchor), { forCancellation: true }), null);
  attributes.clear();
  anchor.target = "_blank";
  assert.equal(getTransitionAnchor(eventFor(anchor), { forCancellation: true }), null);
  anchor.target = "";
  anchor.relList.contains = (token) => token === "external";
  assert.equal(getTransitionAnchor(eventFor(anchor), { forCancellation: true }), null);
});

function pathCoordinates(path) {
  const numbers = path.match(/-?\d+(?:\.\d+)?/g).map(Number);
  return Array.from({ length: numbers.length / 2 }, (_, index) => ({
    x: numbers[index * 2],
    y: numbers[index * 2 + 1],
  }));
}

test("hidden wave endpoints collapse outside the viewport at either edge", () => {
  const beforeCover = pathCoordinates(hiddenTransitionWave);
  const afterReveal = pathCoordinates(
    transitionWavePath({ left: -1, right: -1, center: -1 }, "top"),
  );
  assert.ok(beforeCover.every(({ y }) => y === 101));
  assert.ok(afterReveal.every(({ y }) => y === -1));
});

test("cover and reveal starting shapes overscan every viewport corner", () => {
  for (const path of [
    transitionWavePath({ left: -1, right: -1, center: -1 }, "bottom"),
    transitionWavePath({ left: 101, right: 101, center: 101 }, "top"),
  ]) {
    const coordinates = pathCoordinates(path);
    for (const corner of [
      { x: -1, y: -1 },
      { x: 101, y: -1 },
      { x: 101, y: 101 },
      { x: -1, y: 101 },
    ])
      assert.ok(coordinates.some(({ x, y }) => x === corner.x && y === corner.y));
    assert.equal(Math.min(...coordinates.map(({ x }) => x)), -1);
    assert.equal(Math.max(...coordinates.map(({ x }) => x)), 101);
  }
});

test("partial waves keep separate sides and center without mutating their points", () => {
  const points = { left: 40, right: 60, center: -1 };
  const coordinates = pathCoordinates(transitionWavePath(points, "bottom"));
  assert.deepEqual(coordinates.slice(2), [
    { x: 101, y: 60 },
    { x: 50, y: -1 },
    { x: -1, y: 40 },
  ]);
  assert.deepEqual(points, { left: 40, right: 60, center: -1 });
});
