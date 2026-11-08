type VerticalTrack = readonly (readonly number[])[];

/** First impact is the first downward-to-upward turn, before later rolling/settling. */
export function getIntroFirstLanding(track: VerticalTrack) {
  for (let i = 1; i < track.length - 1; i++) {
    if (track[i][1] > track[i - 1][1] && track[i + 1][1] < track[i][1])
      return { time: track[i][0], y: track[i][1], startY: track[0][1] };
  }
  const last = track[track.length - 1];
  return { time: last[0], y: last[1], startY: track[0][1] };
}

export function getIntroFallProgress(
  time: number,
  y: number,
  landing: ReturnType<typeof getIntroFirstLanding>,
) {
  if (time >= landing.time) return 1;
  return Math.min(1, Math.max(0, (y - landing.startY) / (landing.y - landing.startY)));
}

/** Reference distances are viewport pixels, not pixels in the scaled Figma artboard. */
export function getIntroViewportTravel(bottom: number, scale: number, referenceDistance: number) {
  return Math.max(referenceDistance, bottom + 24) / scale;
}

/** CRAV uses power2.in for the shared upward exit: cubic progress, fade and 0.9 scale. */
export function getIntroExitPose(time: number, start: number, duration: number) {
  const fraction = Math.min(1, Math.max(0, (time - start) / duration));
  const progress = fraction ** 3;
  return { progress, opacity: 1 - progress, scale: 1 - 0.1 * progress };
}
