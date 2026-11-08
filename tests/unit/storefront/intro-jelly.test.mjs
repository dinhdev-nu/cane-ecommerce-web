import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  createIntroContactBlend,
  getIntroJellyMatrix,
} from "../../../src/lib/motion/intro-jelly.ts";
import { getIntroContactInset } from "../../../src/lib/motion/intro-contact.ts";
import { getIntroFrameMatrix } from "../../../src/lib/motion/intro-transform.ts";
import { sampleMotionTrack } from "../../../src/lib/motion/keyframe-track.ts";

const source = JSON.parse(
  readFileSync(new URL("../../../src/lib/motion/intro-keyframes.json", import.meta.url)),
);
const matrixAt = (frame, time) =>
  getIntroFrameMatrix(
    frame,
    Object.fromEntries(
      ["x", "y", "rotation", "scaleX", "scaleY"].map((key) => [
        key,
        sampleMotionTrack(frame.tracks[key], time, source.easings, key.startsWith("scale") ? 1 : 0),
      ]),
    ),
    getIntroContactInset(frame),
  );

test("jelly keeps SVG area and its authored bottom contact point", () => {
  const from = [1.12, 0, 0, 0.88, -5, 8],
    to = [0.94, 0, 0, 1.07, 3, -4];
  for (let mix = 0; mix <= 1; mix += 0.1) {
    const actual = getIntroJellyMatrix(from, to, mix, 80, 170);
    const blend = from.map((v, i) => v + (to[i] - v) * mix);
    assert.ok(Math.abs(actual[0] * actual[3] - actual[1] * actual[2] - 1) < 1e-8);
    for (const offset of [0, 1]) {
      assert.ok(
        Math.abs(
          actual[offset] * 40 +
            actual[offset + 2] * 170 +
            actual[offset + 4] -
            (blend[offset] * 40 + blend[offset + 2] * 170 + blend[offset + 4]),
        ) < 1e-8,
      );
    }
  }
  assert.deepEqual(
    getIntroJellyMatrix([1, 0, 0, 1, 0, 0], [1, 0, 0, 1, 0, 0], 0, 80, 170),
    [1, 0, -0, 1, 0, 0],
  );
});

test("all nine products remain continuous across discrete contact-pose switches", () => {
  for (const product of source.products) {
    const select = createIntroContactBlend(product.states);
    const sample = (time) => {
      const pose = select(time);
      return getIntroJellyMatrix(
        matrixAt(pose.from, time),
        matrixAt(pose.to, time),
        pose.mix,
        product.width,
        product.height,
      );
    };
    const boundaries = [
      ...new Set(product.states.flatMap((state) => state.tracks.opacity.map((key) => key[0]))),
    ];
    for (const time of boundaries) {
      const before = sample(time - 1e-6),
        after = sample(time + 1e-6);
      assert.ok(
        before.every((v, i) => Math.abs(v - after[i]) < 0.02),
        `${product.id} jumps at ${time}`,
      );
    }
  }
});
