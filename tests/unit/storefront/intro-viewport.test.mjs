import { initialIntroTiming as timing } from "../../../src/lib/motion/intro-config.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  getIntroExitPose,
  getIntroFallProgress,
  getIntroFirstLanding,
  getIntroViewportTravel,
} from "../../../src/lib/motion/intro-viewport.ts";

const source = JSON.parse(
  readFileSync(new URL("../../../src/lib/motion/intro-keyframes.json", import.meta.url)),
);

test("every source product has a first impact before its final settling", () => {
  for (const product of source.products) {
    const landing = getIntroFirstLanding(product.tracks.y);
    assert.ok(landing.time > 0 && landing.time < 2.86);
    assert.ok(landing.y > landing.startY);
    assert.equal(getIntroFallProgress(0, landing.startY, landing), 0);
    assert.equal(getIntroFallProgress(landing.time, landing.y, landing), 1);
  }
});

test("the entry fade follows travel and does not restart on a later rebound", () => {
  const landing = { time: 0.5, startY: -500, y: -20 };
  assert.equal(getIntroFallProgress(0.25, -260, landing), 0.5);
  assert.equal(getIntroFallProgress(0.7, -80, landing), 1);
  assert.equal(getIntroFallProgress(0.1, -510, landing), 0);
});

test("portrait, desktop and tall viewports start and finish beyond the actual screen edge", () => {
  for (const { bottom, scale } of [
    { bottom: 430, scale: 0.71 },
    { bottom: 540, scale: 0.35 },
    { bottom: 1400, scale: 0.5 },
  ]) {
    for (const distance of [800, 1000]) {
      const travel = getIntroViewportTravel(bottom, scale, distance);
      assert.ok(bottom - travel * scale <= -24);
      assert.ok(travel * scale >= distance);
    }
  }
});

test("the shared exit uses CRAV's cubic fade and shrink and finishes during curtain reveal", () => {
  const { exit: start, liftDuration: duration } = timing;
  const curtainDuration = timing.duration - start;
  assert.deepEqual(getIntroExitPose(start - 1, start, duration), {
    progress: 0,
    opacity: 1,
    scale: 1,
  });
  const middle = getIntroExitPose(start + duration / 2, start, duration);
  assert.ok(Math.abs(middle.progress - 0.125) < 1e-10);
  assert.ok(Math.abs(middle.opacity - 0.875) < 1e-10);
  assert.ok(Math.abs(middle.scale - 0.9875) < 1e-10);
  assert.deepEqual(getIntroExitPose(timing.duration, start, duration), {
    progress: 1,
    opacity: 0,
    scale: 0.9,
  });
  assert.ok(duration / curtainDuration < 0.6);
});
