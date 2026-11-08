import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { sampleMotionTrack } from "../../../src/lib/motion/keyframe-track.ts";
const source = JSON.parse(
  readFileSync(new URL("../../../src/lib/motion/intro-keyframes.json", import.meta.url)),
);

test("Figma HOLD captions switch at the boundary without crossfading", () => {
  const track = source.captions[0].tracks.opacity;
  assert.equal(sampleMotionTrack(track, 0.079, source.easings), 1);
  assert.equal(sampleMotionTrack(track, 0.08, source.easings), 0);
  assert.equal(sampleMotionTrack(track, 10, source.easings), 0);
});

test("baked physics retains every exported position, rotation and jelly keyframe", () => {
  for (const frame of [
    source.cluster,
    ...source.products,
    ...source.products.flatMap((p) => p.states),
  ]) {
    for (const track of Object.values(frame.tracks)) {
      for (const [time, value] of track) {
        assert.ok(
          Math.abs(sampleMotionTrack(track, time, source.easings) - value) < 1e-6,
          `${frame.id} at ${time}`,
        );
      }
    }
  }
});

test("Figma cubic progress remains continuous and completes at 2.82 seconds", () => {
  const track = source.fill.tracks.scaleX;
  assert.ok(Math.abs(sampleMotionTrack(track, 1.41, source.easings) - 0.5) < 1e-6);
  assert.equal(sampleMotionTrack(track, 2.82, source.easings), 1);
  assert.equal(sampleMotionTrack(undefined, 0, source.easings, 1), 1);
});
