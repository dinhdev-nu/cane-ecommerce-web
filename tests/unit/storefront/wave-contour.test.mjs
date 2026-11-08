import assert from "node:assert/strict";
import test from "node:test";
import { createWaveContour, createWavePose } from "../../../src/lib/motion/wave-contour.ts";
import { wavePaths } from "../../../src/lib/motion/wave-paths.ts";

const pose = {
  left: 20,
  leftControl: -20,
  leftJoint: 20,
  middleControl: -20,
  rightJoint: 23,
  rightControl: 25,
  right: -25,
};
const parse = (path) =>
  Array.from(path.matchAll(/([MLCHVZ])([^MLCHVZ]*)/g), (match) => ({
    type: match[1],
    values: (match[2].match(/-?\d*\.?\d+/g) ?? []).map(Number),
  }));

test("every authored contour is unchanged at rest and remains finite during deformation", () => {
  for (const config of Object.values(wavePaths)) {
    const [, , width, height] = config.viewBox.split(" ").map(Number);
    const render = createWaveContour(config.path, width, Math.min(height, 300) / 300);
    assert.equal(render(createWavePose()), config.path);
    const moved = render(pose);
    assert.notEqual(moved, config.path);
    assert.ok(!/NaN|Infinity/.test(moved));
    assert.equal(parse(moved).length, parse(config.path).length);
  }
});

test("moving a shared endpoint preserves the original smooth tangent across adjacent cubics", () => {
  const path = "M0 50C100 30 200 60 300 50C400 40 500 70 600 50L600 0L0 0Z";
  const commands = parse(createWaveContour(path, 600)(pose));
  const left = commands[1].values;
  const right = commands[2].values;
  assert.notEqual(left[5], 50);
  const incoming = (left[5] - left[3]) / (left[4] - left[2]);
  const outgoing = (right[1] - left[5]) / (right[0] - left[4]);
  assert.ok(Math.abs(incoming - outgoing) < 0.00001);
  assert.deepEqual(
    commands.slice(3),
    parse(path).slice(3),
    "straight joined fill edges stay fixed",
  );
});

test("an explicit closing contour point follows the first moving point without opening a wedge", () => {
  const path = "M0 50C100 30 200 60 300 50L300 100L0 100L0 50Z";
  const moved = parse(createWaveContour(path, 300)(pose));
  assert.notEqual(moved[0].values[1], 50);
  assert.deepEqual(moved[0].values, moved[4].values);
  assert.deepEqual(moved[2].values, [300, 100]);
  assert.deepEqual(moved[3].values, [0, 100]);
});
