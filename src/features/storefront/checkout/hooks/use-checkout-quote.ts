"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getQuote } from "../api";
import type { QuoteInput } from "../types";

/** Address input stays in memory; cache keys contain only this tree's session ID and a revision. */
export function useCheckoutQuote(input: QuoteInput | null, enabled: boolean) {
  const session = useId();
  const client = useQueryClient();
  const signature = JSON.stringify(input);
  const revision = useRef(0);
  const [debounced, setDebounced] = useState<{
    signature: string;
    revision: number;
    input: QuoteInput;
  } | null>(null);
  useEffect(() => {
    if (!enabled || signature === "null" || debounced?.signature === signature) return;
    let active = true;
    const timer = setTimeout(() => {
      if (active)
        setDebounced({
          signature,
          revision: ++revision.current,
          input: JSON.parse(signature) as QuoteInput,
        });
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [signature, enabled, debounced?.signature]);
  const current = enabled && input !== null && debounced?.signature === signature;
  const query = useQuery({
    queryKey: ["storefront", "quote", session, debounced?.revision ?? "pending"],
    queryFn: ({ signal }) => getQuote(debounced!.input, signal),
    enabled: current,
    retry: false,
    gcTime: 0,
  });
  useEffect(() => {
    if (!enabled || !current)
      void client.cancelQueries({ queryKey: ["storefront", "quote", session] });
  }, [enabled, current, client, session]);
  return {
    ...query,
    data: current && !query.isError && !query.isFetching ? query.data : undefined,
    pending: enabled && input !== null && (!current || query.isPending || query.isFetching),
  };
}
