/** IDs only, scoped to the mounted authenticated admin session. */
export class OrderDiscovery {
  private seen: Set<string> | null = null;
  private count = 0;
  private listeners = new Set<() => void>();
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  snapshot = () => this.count;
  acknowledge() {
    this.count = 0;
    this.emit();
  }
  private emit() {
    for (const listener of this.listeners) listener();
  }
  observe(ids: readonly string[]): string[] {
    if (this.seen === null) {
      this.seen = new Set(ids);
      return [];
    }
    const fresh: string[] = [];
    for (const id of ids) {
      if (!this.seen.has(id)) fresh.push(id);
      this.seen.add(id);
    }
    if (fresh.length) {
      this.count += fresh.length;
      this.emit();
    }
    return fresh;
  }
  clear() {
    this.seen = null;
    this.count = 0;
    this.emit();
  }
}
