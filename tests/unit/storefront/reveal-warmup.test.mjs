import assert from "node:assert/strict";
import test from "node:test";
import { createRevealWarmup } from "../../../src/components/storefront/motion/reveal/reveal-warmup.ts";

function environment() {
  const previousWindow = globalThis.window,
    previousObserver = globalThis.IntersectionObserver;
  const tasks = new Map(),
    observed = new Set();
  let notify,
    next = 0;
  globalThis.window = {
    requestIdleCallback(callback) {
      tasks.set(++next, callback);
      return next;
    },
    cancelIdleCallback(id) {
      tasks.delete(id);
    },
  };
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      notify = callback;
    }
    observe(element) {
      observed.add(element);
    }
    unobserve(element) {
      observed.delete(element);
    }
    disconnect() {
      observed.clear();
    }
  };
  return {
    tasks,
    observed,
    enter: (target) => notify([{ target, isIntersecting: true }]),
    flush() {
      const [id, callback] = tasks.entries().next().value;
      tasks.delete(id);
      callback();
    },
    restore() {
      globalThis.window = previousWindow;
      globalThis.IntersectionObserver = previousObserver;
    },
  };
}

test("nearby labels prepare one per idle task and share one rail observation", () => {
  const env = environment();
  try {
    const warmup = createRevealWarmup(),
      rail = {},
      calls = [];
    warmup.add(rail, () => calls.push("one"));
    warmup.add(rail, () => calls.push("two"));
    assert.equal(env.observed.size, 1);
    assert.equal(env.tasks.size, 0);
    env.enter(rail);
    env.flush();
    assert.deepEqual(calls, ["one"]);
    env.flush();
    assert.deepEqual(calls, ["one", "two"]);
    assert.equal(env.tasks.size, 0);
    warmup.dispose();
  } finally {
    env.restore();
  }
});

test("Activity or reduced-motion cleanup cancels queued and late preparation", () => {
  const env = environment();
  try {
    const warmup = createRevealWarmup(),
      rail = {};
    let calls = 0;
    warmup.add(rail, () => calls++);
    env.enter(rail);
    const lateTask = env.tasks.values().next().value;
    warmup.dispose();
    env.enter(rail);
    lateTask();
    assert.equal(calls, 0);
    assert.equal(env.tasks.size, 0);
    assert.equal(env.observed.size, 0);
  } finally {
    env.restore();
  }
});
