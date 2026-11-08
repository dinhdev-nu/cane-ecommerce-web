import assert from "node:assert/strict";
import test from "node:test";
import { getReadyDestinationPage } from "../../../src/components/storefront/motion/transition/page-readiness.ts";

const page = (path, { visible = true, hydrated = true } = {}) => ({
  dataset: { pagePath: path, motionReady: String(hydrated) },
  getClientRects: () => (visible ? [{}] : []),
});

test("an outgoing Home page cannot open the Products curtain before route commit", () => {
  assert.equal(getReadyDestinationPage("/products", [page("/")]), undefined);
});

test("a retained Products Activity waits for visibility and hydration on revisit", () => {
  const outgoing = page("/");
  assert.equal(
    getReadyDestinationPage("/products", [outgoing, page("/products", { visible: false })]),
    undefined,
  );
  assert.equal(
    getReadyDestinationPage("/products", [outgoing, page("/products", { hydrated: false })]),
    undefined,
  );
  const incoming = page("/products");
  assert.equal(getReadyDestinationPage("/products", [outgoing, incoming]), incoming);
});
