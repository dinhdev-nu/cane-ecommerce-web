type PhotoBox = { x: number; y: number; width: number; height: number };

/** Broad sweeps through the photos, measured again after responsive text/layout changes. */
export function createStoryTrail(photos: readonly PhotoBox[]) {
  const anchors = photos.map(({ x, y, width, height }) => ({
    x: x + width / 2,
    y: y + height / 2,
  }));
  return anchors.slice(0, -1).map((from, index) => {
    const to = anchors[index + 1];
    const drop = to.y - from.y;
    const span = Math.abs(to.x - from.x);
    const first = index === 0;
    const last = index === anchors.length - 2;
    // Long vertical handles make rounded turns and a gentle horizontal crossing.
    // The opening leaves the first photo sideways, clear of its caption; the
    // final sweep flattens into the last photo, like the end of Take Away.
    const departure = first
      ? { x: from.x - span * 0.6, y: from.y + drop * 0.08 }
      : { x: from.x + (index === 1 ? -1 : 1) * span * 0.06, y: from.y + drop * 0.98 };
    const arrival = last
      ? { x: to.x - span * 0.55, y: to.y - drop * 0.02 }
      : { x: to.x - span * 0.01, y: to.y - drop * 0.98 };
    return {
      start: from.y,
      end: to.y,
      d: `M${from.x} ${from.y} C${departure.x} ${departure.y} ${arrival.x} ${arrival.y} ${to.x} ${to.y}`,
    };
  });
}
