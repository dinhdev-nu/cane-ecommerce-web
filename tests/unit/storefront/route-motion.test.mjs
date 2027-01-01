import assert from "node:assert/strict";
import test from "node:test";
import {
  afterRouteTransition,
  startPageEntrance,
  holdRouteMotion,
  releaseRouteMotion,
  isVisualMotionLocked,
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

test("document intro gates page and shared layout despite transition resets", (t) => {
  const root = documentFixture(t);
  document.documentElement.dataset.initialIntro = "pending";
  let starts = 0;
  afterRouteTransition(root("/"), () => starts++);
  afterRouteTransition({ closest: () => null }, () => starts++);
  assert.equal(isVisualMotionLocked(), true);
  holdRouteMotion("/products");
  releaseRouteMotion();
  assert.equal(starts, 0);
  assert.equal(isVisualMotionLocked(), true);
  delete document.documentElement.dataset.initialIntro;
  releaseRouteMotion();
  releaseRouteMotion();
  assert.equal(starts, 2);
  assert.equal(isVisualMotionLocked(), false);
});

test("route lock events stop and resume the shared scroll controller", (t) => {
  documentFixture(t);
  const states = [];
  const record = () => states.push(isVisualMotionLocked());
  document.addEventListener("storefront:route-motion-hold", record);
  document.addEventListener("storefront:route-motion-release", record);
  holdRouteMotion("/products");
  releaseRouteMotion();
  assert.deepEqual(states, [true, false]);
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

test("the entrance cue starts only visual work, including late subscribers", (t) => {
  const root = documentFixture(t);
  const page = root("/products");
  const seen = [];
  holdRouteMotion("/products");
  afterRouteTransition(page, () => seen.push("dialog"));
  afterRouteTransition(page, () => seen.push("art"), "reveal");
  const cancel = afterRouteTransition(page, () => seen.push("stale"), "reveal");
  cancel();
  startPageEntrance();
  afterRouteTransition(page, () => seen.push("text"), "reveal");
  assert.deepEqual(seen, ["art", "text"]);
  assert.equal(isVisualMotionLocked(), true);
  releaseRouteMotion();
  assert.deepEqual(seen, ["art", "text", "dialog"]);
  holdRouteMotion("/products");
  afterRouteTransition(page, () => seen.push("reduced"), "reveal");
  assert.equal(seen.length, 3);
  releaseRouteMotion();
  assert.equal(seen.at(-1), "reduced");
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
