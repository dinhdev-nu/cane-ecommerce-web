"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GuestApiError } from "@/services/http/guest-client";
import { getGuestOrder, requestCancel } from "../api";
import { canPoll } from "../session";
import type { OrderSession } from "../types";
const subscribeVisibility = (notify: () => void) => {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
};
const visibleNow = () => document.visibilityState === "visible";

export function useGuestOrder(session: OrderSession | null, active: boolean) {
  const client = useQueryClient();
  const sessionId = session?.id;
  const visible = useSyncExternalStore(subscribeVisibility, visibleNow, () => true);
  const controller = useRef<AbortController | null>(null);
  const [cancel, setCancel] = useState<{
    sessionId: string | undefined;
    state: "idle" | "sending" | "sent" | "error";
    message?: string;
  }>({ sessionId, state: "idle" });
  const query = useQuery({
    queryKey: ["guest-order", sessionId ?? "absent"],
    enabled: active && !!session,
    queryFn: ({ signal }) => {
      if (!session) throw new GuestApiError("ORDER_LINK_INVALID");
      return getGuestOrder(session.token, signal);
    },
    gcTime: 0,
    staleTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    refetchIntervalInBackground: false,
    refetchInterval: (current) => {
      if (!session || !active || current.state.error) return false;
      return canPoll(current.state.data?.order.status, session.startedAt, Date.now(), visible)
        ? 5000
        : false;
    },
  });
  useEffect(() => {
    if (active || !sessionId) return;
    controller.current?.abort();
    controller.current = null;
    void client.cancelQueries({ queryKey: ["guest-order", sessionId], exact: true });
  }, [active, sessionId, client]);
  useEffect(() => {
    if (!sessionId) return;
    return () => {
      controller.current?.abort();
      controller.current = null;
      const key = ["guest-order", sessionId];
      void client.cancelQueries({ queryKey: key, exact: true });
      client.removeQueries({ queryKey: key, exact: true });
    };
    // Keep data while the mounted dialog exits; remove it on exit/unmount/session change.
  }, [sessionId, client]);
  async function cancelOrder(reason: string) {
    if (!session || !active || controller.current) return;
    const abort = new AbortController();
    controller.current = abort;
    setCancel({ sessionId: session.id, state: "sending" });
    try {
      const result = await requestCancel(session.token, reason.trim() || null, abort.signal);
      if (abort.signal.aborted) return;
      if (result.orderNumber !== query.data?.order.orderNumber)
        throw new GuestApiError("INVALID_RESPONSE");
      setCancel({ sessionId: session.id, state: "sent" });
      await query.refetch();
    } catch (error) {
      if (abort.signal.aborted) return;
      setCancel({
        sessionId: session.id,
        state: "error",
        message:
          error instanceof GuestApiError && error.code === "STATE_CONFLICT"
            ? "The order has changed. Refresh its details before trying again."
            : "We could not confirm your request. Refresh the order before retrying; your request may already be recorded.",
      });
    } finally {
      if (controller.current === abort) controller.current = null;
    }
  }
  return {
    query,
    cancelOrder,
    cancel: cancel.sessionId === sessionId ? cancel : { sessionId, state: "idle" as const },
  };
}
