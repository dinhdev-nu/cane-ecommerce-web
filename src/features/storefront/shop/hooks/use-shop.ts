"use client";
import { useQuery } from "@tanstack/react-query";
import { getShop, shopKey } from "../api";
export function useShop() {
  return useQuery({ queryKey: shopKey, queryFn: ({ signal }) => getShop(signal) });
}
