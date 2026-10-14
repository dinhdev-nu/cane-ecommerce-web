import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createIntroPlayback, getIntroSourceTime } from "../../../src/lib/motion/intro-playback.ts";
import { sampleMotionTrack } from "../../../src/lib/motion/keyframe-track.ts";

const timing = { duration: 3.6, exit: 2.5, dropEnd: 2.24, sourceDropEnd: 2.52, liftDuration: 0.75 };

test("ready pages keep the nominal 3.6-second intro and complete the curtain", () => {
  const playback = createIntroPlayback(timing);
  let state, elapsed = 0;
  do { state = playback.advance(1/120, true); elapsed += 1/120; } while (!state.finished);
  assert.ok(Math.abs(elapsed - 3.6) < 0.02);
  assert.equal(state.time, 3.6);
  assert.equal(state.revealStarted, true);
});

test("pending assets slow the falling scene before it reaches the reveal", () => {
  const fast = createIntroPlayback(timing), slow = createIntroPlayback(timing);
  let normal, pending;
  for (let i=0; i<120; i++) {
    normal = fast.advance(1/60, true);
    pending = slow.advance(1/60, false);
  }
  assert.ok(pending.time < normal.time - 0.1);
  assert.ok(pending.speed > 0.55 && pending.speed < 0.95);
  assert.equal(pending.revealStarted, false);
});

test("a late page waits behind a covered curtain and resumes without rewinding", () => {
  const playback = createIntroPlayback(timing);
  let state;
  for (let i=0; i<360; i++) state = playback.advance(1/60, false);
  assert.equal(state.time, timing.exit);
  assert.ok(state.waiting > 1);
  assert.equal(state.revealStarted, false);
  const priorSpeed = state.speed;
  const next = playback.advance(1/60, true);
  assert.ok(next.time > state.time);
  assert.ok(next.speed - priorSpeed < 0.05);
  assert.equal(next.revealStarted, true);
  for (let i=0; i<120; i++) state = playback.advance(1/60, true);
  assert.equal(state.finished, true);
});

test("retiming keeps every phase ordered and velocity continuous at joins", () => {
  const sample = time => getIntroSourceTime(time,timing,3.12,4.5);
  assert.equal(sample(0), 0);
  assert.ok(Math.abs(sample(timing.dropEnd) - 2.52) < 1e-10);
  assert.equal(sample(timing.exit), 3.12);
  assert.equal(sample(timing.duration), 4.5);
  let previous = 0;
  for (let time=0; time<=3.6; time+=0.001) {
    const value = sample(time);
    assert.ok(value >= previous, `source clock reverses at ${time}`);
    previous = value;
  }
  for (const join of [timing.dropEnd,timing.exit,timing.exit + timing.liftDuration]) {
    const delta = 1e-5;
    const left = (sample(join)-sample(join-delta))/delta;
    const right = (sample(join+delta)-sample(join))/delta;
    assert.ok(Math.abs(left-right) < 0.001);
  }
});

test("the collective lift stays visible for its full authored 750ms before the invisible tail is shortened", () => {
  const source = JSON.parse(readFileSync(new URL("../../../src/lib/motion/intro-keyframes.json",import.meta.url)));
  const liftEnd = source.cluster.tracks.y.at(-1)[0];
  assert.ok(Math.abs(liftEnd - source.exit - timing.liftDuration) < 1e-10);
  for (const elapsed of [0,0.15,0.3,0.45,0.6,0.7,0.75]) {
    const time = getIntroSourceTime(timing.exit + elapsed,timing,source.exit,source.duration);
    assert.ok(Math.abs(time - (source.exit + elapsed)) < 1e-10);
    const opacity = sampleMotionTrack(source.cluster.tracks.opacity,time,source.easings);
    const y = sampleMotionTrack(source.cluster.tracks.y,time,source.easings);
    if (elapsed > 0 && elapsed < timing.liftDuration) {
      assert.ok(opacity > 0, `collective lift vanished after ${elapsed}s`);
      assert.ok(y < 0, `collective lift did not move up after ${elapsed}s`);
    }
  }
});

test("background resumes and bad deltas cannot skip impacts or reverse the scene", () => {
  const playback = createIntroPlayback(timing);
  assert.equal(playback.advance(-10,true).time, 0);
  assert.ok(playback.advance(10,true).time <= 0.05);
});
