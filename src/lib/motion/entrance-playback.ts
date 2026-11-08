/** Prepare entrances behind the curtain, keeping their playhead at zero until release. */
export function createEntrancePlayback() {
  let released = false;
  let disposed = false;
  const pending = new Set<() => void>();
  return {
    run(callback: () => void) {
      if (disposed) return;
      if (released) callback();
      else pending.add(callback);
    },
    release() {
      if (disposed || released) return;
      released = true;
      pending.forEach((callback) => callback());
      pending.clear();
    },
    cancel() {
      disposed = true;
      pending.clear();
    },
  };
}
