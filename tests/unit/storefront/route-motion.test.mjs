import assert from "node:assert/strict";
import test from "node:test";
import {
  afterRouteTransition,
  holdRouteMotion,
  releaseRouteMotion,
} from "../../../src/components/storefront/motion/transition/route-motion.ts";

function documentFixture(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "document");
  const document = new EventTarget();
  document.documentElement = { dataset: {} };
  Object.defineProperty(globalThis, "document", { value: document, configurable: true });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "document", previous);
    else delete globalThis.document;
  });
  return (path) => ({ closest: () => ({ dataset: { pagePath: path } }) });
}

test("only the incoming route waits; ordinary loads and footer can start immediately", (t) => {
  const root = documentFixture(t);
  let starts = 0;
  afterRouteTransition(root("/"), () => starts++);
  holdRouteMotion("/products");
  afterRouteTransition(root("/"), () => starts++);
  afterRouteTransition({ closest: () => null }, () => starts++);
  assert.equal(starts, 3);
});

test("incoming motion starts once after release, including repeated cancellation/reset", (t) => {
  const root = documentFixture(t);
  holdRouteMotion("/products");
  let starts = 0;
  afterRouteTransition(root("/products"), () => starts++);
  assert.equal(starts, 0);
  releaseRouteMotion();
  releaseRouteMotion();
  assert.equal(starts, 1);
});

test("Activity cleanup cancels a deferred callback before its DOM is hidden", (t) => {
  const root = documentFixture(t);
  holdRouteMotion("/products");
  let stale = 0;
  const cleanup = afterRouteTransition(root("/products"), () => stale++);
  cleanup();
  releaseRouteMotion();
  assert.equal(stale, 0);
  let resumed = 0;
  afterRouteTransition(root("/products"), () => resumed++);
  assert.equal(resumed, 1);
});
