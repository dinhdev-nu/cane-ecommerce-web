import type { OrderSession } from "./types";

export function tokenFromFragment(hash: string): string | null {
  // Preserve fragment for refresh; reject duplicate/extra keys and oversized tokens.
  return /^#t=[A-Za-z0-9_.-]{1,512}$/.test(hash) ? hash.slice(3) : null;
}
export function sessionFromFragment(hash: string): OrderSession | null {
  const token = tokenFromFragment(hash);
  return token ? { id: crypto.randomUUID(), token, startedAt: Date.now() } : null;
}
export function canPoll(
  status: string | undefined,
  startedAt: number,
  now: number,
  visible: boolean,
) {
  return status === "awaiting_payment" && visible && now >= startedAt && now - startedAt < 300000;
}
export function canRequestCancel(status: string, requested: boolean) {
  return (
    !requested &&
    ["awaiting_payment", "confirmed", "preparing", "ready_for_pickup"].includes(status)
  );
}
