import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import {
  hiddenTransitionWave,
  isStorefrontMotionPath,
  normalizeMotionPathname,
  transitionWavePath,
} from "../../../src/lib/motion/transition-config.ts";

// Node's type stripping does not resolve the app's TypeScript path aliases.
// Resolve only this helper's dependency, then remove the hook after import.
const configUrl = new URL("../../../src/lib/motion/transition-config.ts", import.meta.url).href;
const aliasHook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/motion/transition-config")
      return { url: configUrl, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});
let getTransitionDestination;
let getTransitionAnchor;
let shouldCancelQueuedTransition;
try {
  ({ getTransitionDestination, getTransitionAnchor, shouldCancelQueuedTransition } =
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
    assert.deepEqual(getTransitionDestination(href, home), {
      href: expectedHref,
      pathname: "/products",
    });
  }
  assert.deepEqual(getTransitionDestination("/", products), {
    href: "/",
    pathname: "/",
  });
  assert.deepEqual(getTransitionDestination("/?from=products", products), {
    href: "/?from=products",
    pathname: "/",
  });
});

test("same-path searches, trailing slashes and hash navigation bypass curtains", () => {
  for (const href of ["/", "/?q=x", "#main", "/products#main"])
    assert.equal(getTransitionDestination(href, home), null, href);
  for (const href of ["/products/", "/products?q=1", "#main", "/#main"])
    assert.equal(getTransitionDestination(href, `${products}?q=2`), null, href);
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
    assert.equal(getTransitionDestination(href, home), null, href);
  assert.equal(getTransitionDestination("/products", "invalid base URL"), null);
});

test("Contact participates in curtains while its own form and hash navigation stay native", () => {
  for (const source of [home, products]) {
    assert.deepEqual(getTransitionDestination("/contact?from=menu", source), {
      href: "/contact?from=menu",
      pathname: "/contact",
    });
  }
  assert.deepEqual(getTransitionDestination("/products", contact), {
    href: "/products",
    pathname: "/products",
  });
  for (const href of ["/contact/", "/contact?draft=1", "#contact-email"])
    assert.equal(getTransitionDestination(href, contact), null, href);
  assert.equal(shouldCancelQueuedTransition("#contact-email", contact), true);
});

test("both source and destination must belong to supported storefront routes", () => {
  for (const href of ["/admin", "/orders/view", "/products/one", "/Products"])
    assert.equal(getTransitionDestination(href, home), null, href);
  for (const source of ["/admin", "/orders/view", "/products/one"])
    assert.equal(getTransitionDestination("/", `https://cane.test${source}`), null, source);
});

test("an explicit 404 source can return through curtains only to known storefront routes", () => {
  const missing = "https://cane.test/a/missing-page";
  assert.equal(getTransitionDestination("/contact", missing), null);
  for (const href of ["/", "/products", "/contact"])
    assert.deepEqual(getTransitionDestination(href, missing, true), { href, pathname: href });
  for (const href of [
    "/admin",
    "/another-missing-page",
    "/#pure",
    "https://elsewhere.test/products",
  ])
    assert.equal(getTransitionDestination(href, missing, true), null, href);
});

test("same-page, search and hash choices cancel an obsolete queued route", () => {
  for (const href of ["/", "/?q=x", "#main", "/#pure", "/products#main"])
    assert.equal(shouldCancelQueuedTransition(href, home), true, href);
  for (const href of ["/products/", "/products?q=1", "#main", "/#pure"])
    assert.equal(shouldCancelQueuedTransition(href, products), true, href);
  for (const href of [
    "/products",
    "https://elsewhere.test/#main",
    "mailto:test@cane.test",
    "javascript:alert(1)",
    "http://[",
  ])
    assert.equal(shouldCancelQueuedTransition(href, home), false, href);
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
