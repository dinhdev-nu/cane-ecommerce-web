import { guestRequest } from "@/services/http/guest-client";
import { parseCancelResult, parseGuestOrder } from "./schema";
export async function getGuestOrder(token: string, signal: AbortSignal) {
  return parseGuestOrder(await guestRequest("/guest/order", token, { signal }));
}
export async function requestCancel(token: string, reason: string | null, signal: AbortSignal) {
  return parseCancelResult(
    await guestRequest("/guest/order/cancel-request", token, { body: { reason }, signal }),
  );
}
