"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AdminClient } from "@/services/http/admin/client";
import { readSession } from "@/features/admin/auth/api";
import type { AdminSession } from "@/features/admin/auth/types";
import { AdminNavigationProvider } from "./navigation-provider";
import { OrderDiscovery } from "@/features/admin/orders/discovery";
import { AdminFeedbackProvider } from "./feedback-provider";

type SessionState = {
  status: "checking" | "ready" | "guest" | "unavailable";
  session: AdminSession | null;
};
type AdminContextValue = SessionState & {
  client: AdminClient;
  refreshSession: () => Promise<AdminSession | null>;
  epoch: number;
  discovery: OrderDiscovery;
};
const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [queries] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, staleTime: 0, gcTime: 60000 },
          mutations: { retry: false },
        },
      }),
  );
  const [state, setState] = useState<SessionState>({ status: "checking", session: null });
  const [epoch, setEpoch] = useState(0);
  const [discovery] = useState(() => new OrderDiscovery());
  const generation = useRef(0);
  const advance = useCallback(() => ++generation.current, []);
  const identity = useRef<string | null>(null);
  const [client] = useState(() => new AdminClient());
  const refreshSession = useCallback(
    async (signal?: AbortSignal) => {
      const current = advance();
      try {
        const session = await readSession(client, signal);
        if (current === generation.current) {
          const next = session
            ? `${session.user.id}:${session.user.role}:${session.permissions.canConfirmBank}`
            : "guest";
          if (identity.current !== null && identity.current !== next) {
            client.reset();
            discovery.clear();
            void queries.cancelQueries();
            queries.clear();
            setEpoch((value) => value + 1);
          }
          identity.current = next;
          setState({ status: session ? "ready" : "guest", session });
        }
        return session;
      } catch (error) {
        if (current === generation.current) setState({ status: "unavailable", session: null });
        throw error;
      }
    },
    [client, queries, advance, discovery],
  );
  useEffect(() => {
    const controller = new AbortController();
    const clear = () => {
      client.reset();
      discovery.clear();
      advance();
      void queries.cancelQueries();
      queries.clear();
      setEpoch((value) => value + 1);
    };
    client.onAccessLost((status) => {
      clear();
      setState({ status: status === 401 ? "guest" : "checking", session: null });
      if (status === 401) {
        // A new document clears private RSC/UI state across an auth boundary.
        window.location.assign(new URL("/admin/login", window.location.origin).href);
      } else void refreshSession().catch(() => {});
    });
    void refreshSession(controller.signal).catch(() => {});
    const recheck = () => {
      if (document.visibilityState === "visible") void refreshSession().catch(() => {});
    };
    const interval = setInterval(recheck, 15000);
    document.addEventListener("visibilitychange", recheck);
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) {
        clear();
        setState({ status: "checking", session: null });
        recheck();
      }
    };
    window.addEventListener("pageshow", restored);
    return () => {
      controller.abort();
      advance();
      clearInterval(interval);
      document.removeEventListener("visibilitychange", recheck);
      window.removeEventListener("pageshow", restored);
      client.onAccessLost(() => {});
      client.reset();
      discovery.clear();
      void queries.cancelQueries();
      queries.clear();
    };
  }, [client, queries, refreshSession, advance, discovery]);
  return (
    <QueryClientProvider client={queries}>
      <AdminContext value={{ ...state, client, refreshSession, epoch, discovery }}>
        <AdminFeedbackProvider key={epoch}>
          <AdminNavigationProvider>{children}</AdminNavigationProvider>
        </AdminFeedbackProvider>
      </AdminContext>
    </QueryClientProvider>
  );
}
export function useAdmin() {
  const value = useContext(AdminContext);
  if (!value) throw new Error("Admin provider is required");
  return value;
}
