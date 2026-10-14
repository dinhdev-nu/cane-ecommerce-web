type IntroPlaybackTiming = {
  duration: number;
  dropEnd: number;
  sourceDropEnd: number;
  exit: number;
};

/** Retiming is separate from the archived Figma poses and their easing. */
export function getIntroSourceTime(time: number, timing: IntroPlaybackTiming, sourceExit: number, sourceDuration: number) {
  const dropRate = timing.sourceDropEnd / timing.dropEnd;
  const exitRate = (sourceDuration - sourceExit) / (timing.duration - timing.exit);
  if (time <= timing.dropEnd) return Math.max(0, time) * dropRate;
  if (time >= timing.exit) return Math.min(sourceDuration, sourceExit + (time - timing.exit) * exitRate);
  // Hermite interpolation keeps velocity continuous across the compressed settle.
  const span = timing.exit - timing.dropEnd;
  const p = (time - timing.dropEnd) / span;
  return (2*p**3 - 3*p**2 + 1) * timing.sourceDropEnd
    + (p**3 - 2*p**2 + p) * span * dropRate
    + (-2*p**3 + 3*p**2) * sourceExit
    + (p**3 - p**2) * span * exitRate;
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
