import test from "node:test";
import assert from "node:assert/strict";
import {
  closestJourneyProgress,
  journeyFlightProgress,
} from "../../../src/app/(storefront)/_components/journey-flight.ts";

const landmarks = [
  { position: 300, progress: 0 },
  { position: 800, progress: 0.18 },
  { position: 1300, progress: 0.44 },
  { position: 3050, progress: 1 },
  { position: 3100, progress: 1 },
];

test("a photo's vertical arrival maps to its path location, including horizontal flight legs", () => {
  for (const landmark of landmarks) {
    const scrollProgress = (landmark.position - 300) / 2800;
    assert.ok(
      Math.abs(journeyFlightProgress(landmarks, scrollProgress) - landmark.progress) < 1e-9,
    );
  }
  assert.equal(journeyFlightProgress(landmarks, -0.1), 0);
  assert.equal(journeyFlightProgress(landmarks, 1.1), 1);
});

test("reverse scroll retraces the same arrival mapping without skipping the last city", () => {
  const forward = Array.from({ length: 1001 }, (_, index) =>
    journeyFlightProgress(landmarks, index / 1000),
  );
  assert.equal(forward[0], 0);
  assert.equal(forward.at(-1), 1);
  forward.forEach((value, index) => {
    assert.ok(Number.isFinite(value) && value >= 0 && value <= 1);
    if (index) assert.ok(value >= forward[index - 1]);
  });
  const reverse = Array.from({ length: 1001 }, (_, index) =>
    journeyFlightProgress(landmarks, (1000 - index) / 1000),
  );
  assert.deepEqual(reverse, [...forward].reverse());
});

test("route arrival search cannot move behind a previously visited destination", () => {
  const pointAt = (progress) => ({ x: 100 * progress, y: 200 * progress });
  assert.ok(Math.abs(closestJourneyProgress(pointAt, { x: 35, y: 70 }) - 0.35) < 1e-5);
  assert.equal(closestJourneyProgress(pointAt, { x: 35, y: 70 }, 0.6), 0.6);
  assert.equal(closestJourneyProgress(pointAt, { x: 100, y: 200 }, 0.6), 1);
});
