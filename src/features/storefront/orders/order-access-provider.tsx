"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { orderViewHref } from "../checkout/schema";
import { sessionFromFragment } from "./session";
import type { OrderSession } from "./types";

type Access = {
  session: OrderSession | null;
  openOrder: (href: string) => boolean;
  openFragment: (hash: string) => void;
  clearOrder: () => void;
};
const Context = createContext<Access | null>(null);
export function OrderAccessProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [state, setState] = useState<{ pathname: string; session: OrderSession | null }>({
    pathname,
    session: null,
  });
  if (state.pathname !== pathname) setState({ pathname, session: null });
  const openOrder = useCallback(
    (href: string) => {
      const safe = orderViewHref(
        new URL(href, window.location.origin).href,
        window.location.origin,
      );
      const session = safe ? sessionFromFragment(safe.slice(safe.indexOf("#"))) : null;
      if (!session) return false;
      setState({ pathname, session });
      return true;
    },
    [pathname],
  );
  const clearOrder = useCallback(() => setState((current) => ({ ...current, session: null })), []);
  const openFragment = useCallback(
    (hash: string) => setState({ pathname, session: sessionFromFragment(hash) }),
    [pathname],
  );
  const value = useMemo(
    () => ({
      session: state.pathname === pathname ? state.session : null,
      openOrder,
      openFragment,
      clearOrder,
    }),
    [state, pathname, openOrder, openFragment, clearOrder],
  );
  return <Context value={value}>{children}</Context>;
}
export function useOrderAccess() {
  const value = useContext(Context);
  if (!value) throw new Error("OrderAccessProvider required");
  return value;
}
