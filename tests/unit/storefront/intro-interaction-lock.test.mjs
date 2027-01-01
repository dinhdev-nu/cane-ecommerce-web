import assert from "node:assert/strict";
import test from "node:test";
import { lockIntroInteraction } from "../../../src/components/storefront/motion/intro/intro-interaction-lock.ts";

test("intro waits for each shell region to hydrate and restores its original inert state", () => {
  const previousDocument = globalThis.document;
  const previousObserver = globalThis.MutationObserver;
  const header = {
    inert: false,
    dataset: {},
    matches: (selector) => selector === "header",
    querySelector: () => null,
  };
  const cart = {
    inert: false,
    dataset: {},
    matches: (selector) => selector === "[data-cart-trigger]",
  };
  const main = { inert: false, dataset: {}, matches: () => false, querySelector: () => null };
  // A section header can contain a hydrated child without being hydrated itself.
  const sectionHeader = {
    inert: false,
    dataset: {},
    matches: (selector) => selector === "header",
    querySelector: () => ({}),
  };
  const footer = {
    inert: true,
    dataset: {},
    matches: (selector) => selector === "footer",
    querySelector: () => ({}),
  };
  let notify;
  let disconnected = false;
  globalThis.document = {
    body: {},
    querySelectorAll: () => [header, main, sectionHeader, footer, cart],
  };
  globalThis.MutationObserver = class {
    constructor(callback) {
      notify = callback;
    }
    observe() {}
    disconnect() {
      disconnected = true;
    }
  };
  try {
    const unlock = lockIntroInteraction();
    assert.equal(cart.inert, true);
    assert.equal(
      header.inert,
      false,
      "shell header must report its own hydration before it is locked",
    );
    assert.equal(main.inert, false, "streamed route HTML must stay untouched before hydration");
    assert.equal(sectionHeader.inert, false, "a nested section header is not the site header");
    header.dataset.motionReady = "true";
    notify();
    assert.equal(header.inert, true);
    assert.equal(main.inert, false);
    main.dataset.motionReady = "true";
    notify();
    assert.equal(main.inert, true);
    assert.equal(sectionHeader.inert, false, "locking main must not mutate unhydrated descendants");
    unlock();
    unlock();
    assert.deepEqual(
      [header.inert, main.inert, sectionHeader.inert, footer.inert],
      [false, false, false, true],
    );
    assert.equal(disconnected, true);
    assert.equal(cart.inert, false);
  } finally {
    globalThis.document = previousDocument;
    globalThis.MutationObserver = previousObserver;
  }
});
