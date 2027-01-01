import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { getIntroHopPose } from "../../../src/lib/motion/intro-hop.ts";
import { sampleMotionTrack } from "../../../src/lib/motion/keyframe-track.ts";
import { initialIntroTiming as timing } from "../../../src/lib/motion/intro-config.ts";

const { hopStart: start, exit: end } = timing;
const at = (p) => getIntroHopPose(start + p * (end - start), start, end);

test("the hop starts after all nine source products have settled", () => {
  const source = JSON.parse(
    readFileSync(new URL("../../../src/lib/motion/intro-keyframes.json", import.meta.url)),
  );
  assert.equal(source.products.length, 9);
  for (const product of source.products) {
    for (const property of ["x", "y", "rotation", "scaleX", "scaleY", "opacity"]) {
      const fallback = property.startsWith("scale") || property === "opacity" ? 1 : 0;
      const sample = (time) =>
        sampleMotionTrack(product.tracks[property], time, source.easings, fallback);
      assert.equal(
        sample(timing.sourceSettled),
        sample(source.exit),
        `${product.id} is still moving: ${property}`,
      );
    }
  }
  assert.equal(sampleMotionTrack(source.cluster.tracks.opacity, source.exit, source.easings), 1);
});

test("the cluster rises visibly, lands and has one smaller rebound before reveal", () => {
  assert.ok(Math.abs(at(0.44).y + 52) < 1e-10);
  assert.ok(Math.abs(at(0.8).y) < 1e-10);
  assert.ok(Math.abs(at(0.9).y + 3.64) < 1e-10);
  for (let p = 0; p <= 1; p += 0.001) {
    const pose = at(p);
    assert.ok(pose.y <= 1e-10 && pose.y >= -52 - 1e-10);
    assert.ok(Math.abs(pose.scaleX * pose.scaleY - 1) < 1e-10);
    assert.ok(pose.scaleY >= 0.982 && pose.scaleY <= 1.03);
  }
});

test("the hop is neutral before it starts and while readiness holds the scene", () => {
  for (const time of [0, start, end, end + 0.1, end + 10]) {
    assert.deepEqual(getIntroHopPose(time, start, end), {
      y: 0,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
    });
  }
});

test("hop movement and jelly stay continuous at the launch, peak, landing, rebound and return", () => {
  for (const p of [0, 0.44, 0.7, 0.8, 0.9, 1]) {
    // Compare slopes in phase space so the same tolerance applies at any duration.
    const delta = 1e-7;
    const before = at(p - delta);
    const middle = at(p);
    const after = at(p + delta);
    for (const key of ["y", "scaleX", "scaleY", "rotation"]) {
      const left = (middle[key] - before[key]) / delta;
      const right = (after[key] - middle[key]) / delta;
      assert.ok(Math.abs(left - right) < 0.001, `${key} jumps at ${p}`);
    }
  }
});
