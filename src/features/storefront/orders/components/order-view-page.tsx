"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { sessionFromFragment } from "../session";
import type { OrderSession as Session } from "../types";
import { OrderSession } from "./order-session";
import styles from "./order-detail.module.css";

export function OrderViewPage() {
  const [state, setState] = useState<{ ready: boolean; session: Session | null }>({
    ready: false,
    session: null,
  });
  const pathname = usePathname();
  useEffect(() => {
    const read = () =>
      setState({ ready: true, session: sessionFromFragment(window.location.hash) });
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return (
    <article className={styles.pageCard}>
      <p className={styles.kicker}>CANE</p>
      <h1>YOUR ORDER</h1>
      {state.ready ? (
        <OrderSession
          key={state.session?.id ?? "invalid"}
          session={state.session}
          active={pathname === "/orders/view"}
        />
      ) : (
        <p role="status">Loading your order…</p>
      )}
    </article>
  );
}
