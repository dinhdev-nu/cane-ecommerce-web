"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useAdmin } from "@/providers/admin/admin-provider";
import { readOrders } from "../api";
import type { OrderFilters, OrderStatus } from "../types";

export const boardStatuses = ["confirmed", "preparing", "shipping", "ready_for_pickup"] as const;
export function useOrders(filters: OrderFilters, view: string, pages: Record<string, number>) {
  const { client, discovery } = useAdmin();
  const [visible, setVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible",
  );
  useEffect(() => {
    const change = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, []);
  const queries = useQueries({
    queries: (view === "board" ? boardStatuses : [view]).map((status) => ({
      queryKey: ["admin", "orders", status, filters, pages[status] ?? 1],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        readOrders(
          client,
          {
            ...filters,
            ...(status === "filtered" ? {} : { status: status as OrderStatus }),
            page: pages[status] ?? 1,
          },
          signal,
        ),
      refetchInterval: visible ? 15000 : false,
      refetchOnWindowFocus: true,
    })),
  });
  const baseline = useQuery({
    queryKey: ["admin", "orders", "unfiltered"],
    queryFn: ({ signal }) => readOrders(client, { page: 1 }, signal),
    refetchInterval: visible ? 15000 : false,
  });
  const newCount = useSyncExternalStore(discovery.subscribe, discovery.snapshot, () => 0);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    if (!baseline.data) return;
    const ids = baseline.data.items.map((row) => row.id);
    const fresh = discovery.observe(ids);
    if (fresh.length) {
      if (sound && audio.current?.state === "running") {
        const context = audio.current;
        const oscillator = context.createOscillator(),
          gain = context.createGain();
        gain.gain.setValueAtTime(0.08, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.25);
        oscillator.frequency.value = 660;
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.25);
      }
    }
  }, [baseline.data, sound, discovery]);
  const toggleSound = async () => {
    if (sound) {
      setSound(false);
      return;
    }
    try {
      audio.current ??= new AudioContext();
      await audio.current.resume();
      setSound(audio.current.state === "running");
    } catch {
      setSound(false);
    }
  };
  const refresh = () => {
    discovery.acknowledge();
    for (const query of queries) void query.refetch();
    void baseline.refetch();
  };
  return {
    queries,
    failures: baseline.data?.notificationFailures,
    failuresError: baseline.error,
    newCount,
    sound,
    toggleSound,
    refresh,
  };
}
