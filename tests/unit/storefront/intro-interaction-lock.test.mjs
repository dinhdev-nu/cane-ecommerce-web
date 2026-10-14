import assert from "node:assert/strict";
import test from "node:test";
import { lockIntroInteraction } from "../../../src/components/storefront/motion/intro/intro-interaction-lock.ts";

test("intro locks hydrated content while its player loads and restores original inert state", () => {
  const previousDocument = globalThis.document;
  const previousObserver = globalThis.MutationObserver;
  const header = { inert: false, dataset: {}, matches: () => true, querySelector: () => null };
  const main = { inert: false, dataset: {}, matches: () => false, querySelector: () => null };
  const footer = { inert: true, dataset: {}, matches: () => false, querySelector: () => ({}) };
  let notify;
  let disconnected = false;
  globalThis.document = { body: {}, querySelectorAll: () => [header, main, footer] };
  globalThis.MutationObserver = class {
    constructor(callback) { notify = callback; }
    observe() {}
    disconnect() { disconnected = true; }
  };
  try {
    const unlock = lockIntroInteraction();
    assert.equal(header.inert, true);
    assert.equal(main.inert, false, "streamed route HTML must stay untouched before hydration");
    main.dataset.motionReady = "true";
    notify();
    assert.equal(main.inert, true);
    unlock();
    unlock();
    assert.deepEqual([header.inert, main.inert, footer.inert], [false, false, true]);
    assert.equal(disconnected, true);
  } finally {
    globalThis.document = previousDocument;
    globalThis.MutationObserver = previousObserver;
  }
});
