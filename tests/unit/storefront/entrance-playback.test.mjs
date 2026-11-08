import assert from "node:assert/strict";
import test from "node:test";
import { createEntrancePlayback } from "../../../src/lib/motion/entrance-playback.ts";
import { getIntroMarkup } from "../../../scripts/design/intro-markup.mjs";
import { readFileSync } from "node:fs";

test("prepared entrances wait for release, run once, then accept viewport reveals", () => {
  const playback = createEntrancePlayback();
  const calls = [];
  const enter = () => calls.push("hero");
  playback.run(enter);
  playback.run(enter);
  assert.deepEqual(calls, []);
  playback.release();
  playback.release();
  playback.run(() => calls.push("scrolled section"));
  assert.deepEqual(calls, ["hero", "scrolled section"]);
});

test("Activity/reduced-motion cleanup prevents pending and late entrances", () => {
  const playback = createEntrancePlayback();
  let calls = 0;
  playback.run(() => calls++);
  playback.cancel();
  playback.release();
  playback.run(() => calls++);
  assert.equal(calls, 0);
});

test("SSR intro schema stays in sync with the original Figma source without its tracks", () => {
  const load = (name) =>
    JSON.parse(readFileSync(new URL(`../../../src/lib/motion/${name}`, import.meta.url)));
  const source = load("intro-keyframes.json");
  const markup = load("intro-markup.json");
  assert.deepEqual(markup, getIntroMarkup(source));
  assert.equal(markup.products.length, source.products.length);
  assert.ok(!JSON.stringify(markup).includes('"tracks"'));
  assert.ok(!JSON.stringify(markup).includes('"states"'));
});
