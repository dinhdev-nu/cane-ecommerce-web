import type { OrderDetail } from "./types";
export type Preview = ReadonlyArray<{ name: string; quantity: number }>;
type Job = {
  id: string;
  run: (signal: AbortSignal) => Promise<OrderDetail>;
  resolve: (value: Preview | null) => void;
};
/** Session-memory projections only; full detail/PII never enter this cache. */
export class PreviewQueue {
  private cache = new Map<string, Preview>();
  private pending = new Map<string, Promise<Preview | null>>();
  private jobs: Job[] = [];
  private active = new Map<string, AbortController>();
  private generation = 0;
  private readonly concurrency: number;
  private readonly capacity: number;
  constructor(concurrency = 3, capacity = 240) {
    this.concurrency = concurrency;
    this.capacity = capacity;
  }
  get(id: string) {
    return this.cache.get(id);
  }
  request(id: string, run: Job["run"]): Promise<Preview | null> {
    const cached = this.cache.get(id);
    if (cached) return Promise.resolve(cached);
    const existing = this.pending.get(id);
    if (existing) return existing;
    const result = new Promise<Preview | null>((resolve) => {
      this.jobs.push({ id, run, resolve });
    });
    this.pending.set(id, result);
    this.pump();
    return result;
  }
  prioritizeDrawer(id: string) {
    this.active.get(id)?.abort();
    this.jobs = this.jobs.filter((job) => {
      if (job.id !== id) return true;
      job.resolve(null);
      this.pending.delete(id);
      return false;
    });
  }
  clear() {
    this.generation++;
    for (const controller of this.active.values()) controller.abort();
    for (const job of this.jobs) job.resolve(null);
    this.jobs = [];
    this.cache.clear();
    this.pending.clear();
  }
  private pump() {
    while (this.active.size < this.concurrency && this.jobs.length) {
      const job = this.jobs.shift()!;
      const controller = new AbortController();
      const generation = this.generation;
      this.active.set(job.id, controller);
      void job
        .run(controller.signal)
        .then(
          (detail) => {
            if (controller.signal.aborted || generation !== this.generation) {
              job.resolve(null);
              return;
            }
            const projection = detail.items.map(({ name, quantity }) => ({ name, quantity }));
            this.cache.set(job.id, projection);
            if (this.cache.size > this.capacity) this.cache.delete(this.cache.keys().next().value!);
            job.resolve(projection);
          },
          () => job.resolve(null),
        )
        .finally(() => {
          if (this.active.get(job.id) === controller) this.active.delete(job.id);
          if (generation === this.generation) this.pending.delete(job.id);
          this.pump();
        });
    }
  }
}
