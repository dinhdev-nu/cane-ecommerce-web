"use client";
import { useQuery } from "@tanstack/react-query";
import { getPrices, pricesKey } from "../prices-api";

export function usePrices(enabled = true) {
  return useQuery({ queryKey: pricesKey, queryFn: ({ signal }) => getPrices(signal), enabled });
}
