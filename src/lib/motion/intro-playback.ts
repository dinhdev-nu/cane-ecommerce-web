type IntroPlaybackTiming = {
  duration: number;
  dropEnd: number;
  sourceDropEnd: number;
  exit: number;
  liftDuration: number;
};

/** Retiming is separate from the archived Figma poses and their easing. */
export function getIntroSourceTime(time: number, timing: IntroPlaybackTiming, sourceExit: number, sourceDuration: number) {
  const dropRate = timing.sourceDropEnd / timing.dropEnd;
  if (time <= timing.dropEnd) return Math.max(0, time) * dropRate;
  if (time >= timing.exit) {
    const liftEnd = timing.exit + timing.liftDuration;
    // Keep the visible collective lift at its authored speed. Shorten only the
    // invisible source tail after the cluster has finished lifting and fading.
    if (time <= liftEnd) return sourceExit + time - timing.exit;
    const sourceLiftEnd = sourceExit + timing.liftDuration;
    const span = timing.duration - liftEnd;
    return retimeSpan(Math.min(1, (time - liftEnd) / span), sourceLiftEnd, sourceDuration,
      span, 1, (sourceDuration - sourceLiftEnd) / span);
  }
  // Hermite interpolation keeps velocity continuous across the compressed settle.
  const span = timing.exit - timing.dropEnd;
  return retimeSpan((time - timing.dropEnd) / span, timing.sourceDropEnd, sourceExit, span, dropRate, 1);
}

function retimeSpan(p: number, from: number, to: number, span: number, startRate: number, endRate: number) {
  return (2*p**3 - 3*p**2 + 1) * from
    + (p**3 - 2*p**2 + p) * span * startRate
    + (-2*p**3 + 3*p**2) * to
    + (p**3 - p**2) * span * endRate;
}

/** One monotonic scene clock. Pending assets slow the whole scene, never rewind it. */
export function createIntroPlayback(timing: Pick<IntroPlaybackTiming, "duration" | "exit">) {
  let time = 0;
  let speed = 1;
  let waiting = 0;
  let revealStarted = false;
  return {
    advance(delta: number, ready: boolean) {
      // A background-tab resume must not jump over an impact or through a curtain.
      const step = Math.min(0.05, Math.max(0, delta));
      if (!revealStarted && time >= timing.exit && ready) revealStarted = true;
      const fraction = Math.min(1, time / timing.exit);
      const target = ready || revealStarted ? 1 : 1 - 0.45 * fraction * fraction;
      speed += (target - speed) * (1 - Math.exp(-step / 0.22));
      const next = time + step * speed;
      if (!revealStarted && next >= timing.exit) {
        time = timing.exit;
        if (ready) revealStarted = true;
        else waiting += step;
      } else {
        time = Math.min(timing.duration, next);
      }
      return { time, speed, waiting, revealStarted, finished: time >= timing.duration };
    },
  };
}
