import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  getIntroContactFrame,
  getIntroContactInset,
} from "../../../src/lib/motion/intro-contact.ts";
import { sampleMotionTrack } from "../../../src/lib/motion/keyframe-track.ts";
import { getIntroFrameMatrix } from "../../../src/lib/motion/intro-transform.ts";

const source = JSON.parse(
  readFileSync(new URL("../../../src/lib/motion/intro-keyframes.json", import.meta.url)),
);

test("each product has exactly one active contact pose at and between Figma boundaries", () => {
  for (const product of source.products) {
    const boundaries = [
      ...new Set(product.states.flatMap((state) => state.tracks.opacity.map((key) => key[0]))),
    ].sort((a, b) => a - b);
    const times = [
      ...boundaries,
      ...boundaries.slice(1).map((time, i) => (time + boundaries[i]) / 2),
      -1,
      source.duration + 1,
    ];
    for (const state of product.states) {
      assert.ok(state.tracks.opacity.every((key) => source.easings[key[2]] === "hold"));
    }
    for (const time of times) {
      const active = product.states.filter(
        (state) => sampleMotionTrack(state.tracks.opacity, time, source.easings) > 0,
      );
      assert.equal(active.length, 1, `${product.id} at ${time}`);
      assert.equal(getIntroContactFrame(product.states, time)?.id, active[0].id);
    }
  }
});

test("removing bitmap padding keeps the original SVG product box and source contact pivot", () => {
  for (const product of source.products) {
    for (const state of product.states) {
      const [a, b, c, d, x, y] = state.matrix;
      assert.deepEqual([a, b, c, d], [1, 0, 0, 1]);
      const [insetX, insetY] = getIntroContactInset(state);
      assert.ok(Math.abs(x + insetX) < 1e-6);
      assert.ok(Math.abs(y + insetY) < 1e-6);
      assert.ok(Math.abs(x + state.width / 2 - product.width / 2) < 1e-4);
      assert.ok(Math.abs(y + state.height / 2 - product.height / 2) < 1e-4);
    }
  }
});

test("contact inset cancels static translation in affine local coordinates", () => {
  const frame = { matrix: [0, 2, -3, 0, 12, -8], tracks: {} };
  const [dx, dy] = getIntroContactInset(frame);
  const [a, b, c, d, x, y] = frame.matrix;
  assert.ok(Math.abs(a * dx + c * dy + x) < 1e-8);
  assert.ok(Math.abs(b * dx + d * dy + y) < 1e-8);
});

test("CSS frame matrix preserves the source SVG transform order at every motion keyframe", () => {
  for (const frame of [
    source.cluster,
    ...source.products,
    ...source.products.flatMap((p) => p.states),
  ]) {
    const times = [
      ...new Set(Object.values(frame.tracks).flatMap((track) => track.map((key) => key[0]))),
    ];
    for (const time of times) {
      const motion = Object.fromEntries(
        ["x", "y", "rotation", "scaleX", "scaleY"].map((property) => [
          property,
          sampleMotionTrack(
            frame.tracks[property],
            time,
            source.easings,
            property.startsWith("scale") ? 1 : 0,
          ),
        ]),
      );
      const matrix = getIntroFrameMatrix(frame, motion);
      const [a, b, c, d, x, y] = frame.matrix;
      const cx = x + (a * frame.width) / 2 + (c * frame.height) / 2,
        cy = y + (b * frame.width) / 2 + (d * frame.height) / 2;
      for (const [px, py] of [
        [0, 0],
        [frame.width, frame.height],
        [frame.width / 2, frame.height / 2],
      ]) {
        // Independently apply static matrix, center, scale, rotation, then motion translation.
        const sx = (a * px + c * py + x - cx) * motion.scaleX,
          sy = (b * px + d * py + y - cy) * motion.scaleY;
        const expected = [
          sx * Math.cos(motion.rotation) - sy * Math.sin(motion.rotation) + cx + motion.x,
          sx * Math.sin(motion.rotation) + sy * Math.cos(motion.rotation) + cy + motion.y,
        ];
        const actual = [
          matrix[0] * px + matrix[2] * py + matrix[4],
          matrix[1] * px + matrix[3] * py + matrix[5],
        ];
        assert.ok(
          actual.every((v, i) => Math.abs(v - expected[i]) < 1e-6),
          `${frame.id} at ${time}`,
        );
      }
    }
  }
});
