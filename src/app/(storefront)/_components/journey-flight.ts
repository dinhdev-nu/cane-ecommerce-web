export type JourneyPoint = { x: number; y: number };
export type JourneyLandmark = { position: number; progress: number };

/** Find the next arrival on the authored route, rather than guessing a scroll fraction. */
export function closestJourneyProgress(
  pointAt: (progress: number) => JourneyPoint,
  target: JourneyPoint,
  after = 0,
) {
  const distance = (progress: number) => {
    const point = pointAt(progress);
    return (point.x - target.x) ** 2 + (point.y - target.y) ** 2;
  };
  const samples = 512;
  let nearest = after;
  let best = distance(nearest);
  for (let index = 1; index <= samples; index++) {
    const progress = after + ((1 - after) * index) / samples;
    const next = distance(progress);
    if (next < best) {
      best = next;
      nearest = progress;
    }
  }
  let low = Math.max(after, nearest - (1 - after) / samples);
  let high = Math.min(1, nearest + (1 - after) / samples);
  for (let index = 0; index < 20; index++) {
    const first = low + (high - low) / 3;
    const second = high - (high - low) / 3;
    if (distance(first) < distance(second)) high = second;
    else low = first;
  }
  const refined = (low + high) / 2;
  return distance(nearest) < distance(refined) ? nearest : refined;
}

/** Arrival times follow the pictures' vertical layout, including horizontal flight legs. */
export function journeyFlightProgress(
  landmarks: readonly JourneyLandmark[],
  progress: number,
) {
  const first = landmarks[0];
  const last = landmarks[landmarks.length - 1];
  if (progress <= 0) return first.progress;
  if (progress >= 1) return last.progress;
  const position = first.position + progress * (last.position - first.position);
  for (let index = 1; index < landmarks.length; index++) {
    const end = landmarks[index];
    if (position > end.position) continue;
    const start = landmarks[index - 1];
    const distance = end.position - start.position;
    const fraction = distance ? (position - start.position) / distance : 1;
    return start.progress + (end.progress - start.progress) * fraction;
  }
  return last.progress;
}
