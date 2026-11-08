/** Prepare nearby carousel labels one idle task at a time, without playing their entrances. */
export function createRevealWarmup() {
  const groups = new Map<Element, (() => void)[]>();
  const queue = new Set<() => void>();
  let disposed = false;
  let task: number | null = null;
  const idle = typeof window.requestIdleCallback === "function";
  const schedule = () => {
    if (disposed || task !== null || !queue.size) return;
    const run = () => {
      task = null;
      if (disposed) return;
      const prepare = queue.values().next().value;
      if (prepare) {
        queue.delete(prepare);
        prepare();
      }
      schedule();
    };
    task = idle
      ? window.requestIdleCallback(run, { timeout: 250 })
      : window.requestAnimationFrame(run);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      if (disposed) return;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const prepare of groups.get(entry.target) ?? []) queue.add(prepare);
        observer.unobserve(entry.target);
      }
      schedule();
    },
    { rootMargin: "0px 0px 100% 0px" },
  );
  return {
    add(rail: Element, prepare: () => void) {
      const group = groups.get(rail);
      if (group) group.push(prepare);
      else {
        groups.set(rail, [prepare]);
        observer.observe(rail);
      }
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      queue.clear();
      groups.clear();
      if (task !== null) {
        if (idle) window.cancelIdleCallback(task);
        else window.cancelAnimationFrame(task);
      }
    },
  };
}
