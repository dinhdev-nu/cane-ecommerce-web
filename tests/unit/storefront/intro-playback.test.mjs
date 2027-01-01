import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createIntroPlayback, getIntroSourceTime } from "../../../src/lib/motion/intro-playback.ts";
import { sampleMotionTrack } from "../../../src/lib/motion/keyframe-track.ts";

import { initialIntroTiming as timing } from "../../../src/lib/motion/intro-config.ts";

test("ready pages finish in 3s with a 450ms hop and an 800ms curtain reveal", () => {
  const playback = createIntroPlayback(timing);
  let state,
    elapsed = 0;
  do {
    state = playback.advance(1 / 120, "ready");
    elapsed += 1 / 120;
  } while (!state.finished);
  assert.equal(timing.hopStart, 1.75);
  assert.equal(timing.exit, 2.2);
  assert.equal(timing.duration, 3);
  assert.ok(Math.abs(elapsed - timing.duration) < 0.02);
  assert.equal(state.time, timing.duration);
  assert.equal(state.delayed, false);
  assert.equal(state.revealStarted, true);
  assert.ok(timing.entrance > timing.exit && timing.entrance < timing.duration);
  assert.ok(
    Math.abs(timing.exit + timing.reveal.center + 2 * timing.reveal.stagger - elapsed) < 0.02,
  );
});

test("pending images leave all drops at full speed, then hold before the hop", () => {
  const fast = createIntroPlayback(timing),
    slow = createIntroPlayback(timing);
  for (let i = 0; i < 360; i++) {
    const ready = fast.advance(1 / 60, "ready");
    const pending = slow.advance(1 / 60, "pending");
    assert.equal(pending.time, Math.min(ready.time, timing.hopStart));
    assert.equal(pending.revealStarted, false);
  }
  const held = slow.advance(0, "pending");
  assert.ok(held.waiting > 4);
  assert.equal(held.readiness, "pending");
  const resumed = slow.advance(1 / 60, "ready");
  assert.equal(resumed.delayed, true);
  assert.equal(resumed.time, timing.hopStart + 1 / 60);
  assert.equal(resumed.revealStarted, false);
  assert.equal(resumed.readiness, "ready");
});

test("fallback stays distinct from ready and a late resize cannot restart a committed intro", () => {
  for (const readiness of ["fallback", "ready"]) {
    const playback = createIntroPlayback(timing);
    for (let i = 0; i < 120; i++) playback.advance(1 / 60, "pending");
    playback.advance(1 / 60, readiness);
    let state;
    for (let i = 0; i < 100; i++) state = playback.advance(1 / 60, "pending");
    assert.equal(state.readiness, readiness);
    assert.equal(state.finished, true);
  }
});

test("retiming keeps every phase ordered and velocity continuous at joins", () => {
  const sample = (time) => getIntroSourceTime(time, timing, 3.12, 4.5);
  assert.equal(sample(0), 0);
  assert.ok(Math.abs(sample(timing.dropEnd) - 2.52) < 1e-10);
  assert.equal(sample(timing.hopStart), timing.sourceSettled);
  assert.equal(sample(timing.exit), 3.12);
  assert.equal(sample(timing.duration), 4.5);
  let previous = 0;
  for (let time = 0; time <= timing.duration; time += 0.001) {
    const value = sample(time);
    assert.ok(value >= previous, `source clock reverses at ${time}`);
    previous = value;
  }
  for (const join of [
    timing.dropEnd,
    timing.hopStart,
    timing.exit,
    timing.exit + timing.liftDuration,
  ]) {
    const delta = 1e-6;
    const left = (sample(join) - sample(join - delta)) / delta;
    const right = (sample(join + delta) - sample(join)) / delta;
    assert.ok(Math.abs(left - right) < 0.001);
  }
});

test("retiming reaches the complete archived upward exit before the curtain finishes", () => {
  const source = JSON.parse(
    readFileSync(new URL("../../../src/lib/motion/intro-keyframes.json", import.meta.url)),
  );
  const liftEnd = source.cluster.tracks.y.at(-1)[0];
  assert.ok(Math.abs(liftEnd - source.exit - timing.sourceLiftDuration) < 1e-10);
  for (const fraction of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
    const elapsed = fraction * timing.liftDuration;
    const time = getIntroSourceTime(timing.exit + elapsed, timing, source.exit, source.duration);
    assert.ok(time >= source.exit && time <= liftEnd + 1e-10);
    if (fraction === 1) assert.ok(Math.abs(time - liftEnd) < 1e-10);
    const opacity = sampleMotionTrack(source.cluster.tracks.opacity, time, source.easings);
    const y = sampleMotionTrack(source.cluster.tracks.y, time, source.easings);
    if (elapsed > 0 && elapsed < timing.liftDuration) {
      assert.ok(opacity > 0, `collective lift vanished after ${elapsed}s`);
      assert.ok(y < 0, `collective lift did not move up after ${elapsed}s`);
    }
  }
});

test("background resumes and bad deltas cannot skip impacts or reverse the scene", () => {
  const playback = createIntroPlayback(timing);
  assert.equal(playback.advance(-10, "ready").time, 0);
  assert.ok(playback.advance(10, "ready").time <= 0.05);
});
