type IntroPlaybackTiming = {
  duration: number;
  dropEnd: number;
  sourceDropEnd: number;
  hopStart: number;
  sourceSettled: number;
  exit: number;
  liftDuration: number;
  sourceLiftDuration: number;
};

/** Retiming is separate from the archived Figma poses and their easing. */
export function getIntroSourceTime(
  time: number,
  timing: IntroPlaybackTiming,
  sourceExit: number,
  sourceDuration: number,
) {
  const dropRate = timing.sourceDropEnd / timing.dropEnd;
  if (time <= timing.dropEnd) return Math.max(0, time) * dropRate;
  if (time >= timing.exit) {
    const liftEnd = timing.exit + timing.liftDuration;
    const sourceLiftEnd = sourceExit + timing.sourceLiftDuration;
    const liftRate = timing.sourceLiftDuration / timing.liftDuration;
    if (time <= liftEnd)
      return retimeSpan(
        (time - timing.exit) / timing.liftDuration,
        sourceExit,
        sourceLiftEnd,
        timing.liftDuration,
        1,
        liftRate,
      );
    const span = timing.duration - liftEnd;
    return retimeSpan(
      Math.min(1, (time - liftEnd) / span),
      sourceLiftEnd,
      sourceDuration,
      span,
      liftRate,
      (sourceDuration - sourceLiftEnd) / span,
    );
  }
  if (time <= timing.hopStart) {
    // Complete the last contact pose before the whole cluster leaves the ground.
    const span = timing.hopStart - timing.dropEnd;
    return retimeSpan(
      (time - timing.dropEnd) / span,
      timing.sourceDropEnd,
      timing.sourceSettled,
      span,
      dropRate,
      0,
    );
  }
  // Keep the source poses settled throughout the independent hop.
  const span = timing.exit - timing.hopStart;
  return retimeSpan((time - timing.hopStart) / span, timing.sourceSettled, sourceExit, span, 0, 1);
}

function retimeSpan(
  p: number,
  from: number,
  to: number,
  span: number,
  startRate: number,
  endRate: number,
) {
  return (
    (2 * p ** 3 - 3 * p ** 2 + 1) * from +
    (p ** 3 - 2 * p ** 2 + p) * span * startRate +
    (-2 * p ** 3 + 3 * p ** 2) * to +
    (p ** 3 - p ** 2) * span * endRate
  );
}

export type IntroReadiness = "pending" | "ready" | "fallback";

export type IntroPlaybackState = {
  time: number;
  waiting: number;
  delayed: boolean;
  readiness: IntroReadiness;
  revealStarted: boolean;
  finished: boolean;
};

/** Hold at the settled pose. Once the final caption is cued a resize cannot rewind the intro. */
export function createIntroPlayback(
  timing: Pick<IntroPlaybackTiming, "duration" | "hopStart" | "exit"> & { captionChange: number },
) {
  let time = 0;
  let waiting = 0;
  let delayed = false;
  let committed: IntroReadiness = "pending";
  return {
    advance(delta: number, readiness: IntroReadiness): IntroPlaybackState {
      // A background-tab resume must not jump over an impact or through a curtain.
      const step = Math.min(0.05, Math.max(0, delta));
      const next = time + step;
      if (committed === "pending" && next >= timing.captionChange) {
        if (readiness === "pending") delayed = true;
        else committed = readiness;
      }
      if (committed === "pending" && next >= timing.hopStart) {
        waiting += next - timing.hopStart;
        time = timing.hopStart;
      } else {
        time = Math.min(timing.duration, next);
      }
      return {
        time,
        waiting,
        delayed,
        readiness: committed,
        revealStarted: time >= timing.exit,
        finished: time >= timing.duration,
      };
    },
  };
}
