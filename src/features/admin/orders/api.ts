import type { AdminClient } from "@/services/http/admin/client";
import type { OrderDetail, OrderFilters, OrdersPage } from "./types";

export function queryString(values: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(values))
    if (value !== undefined && value !== "") search.set(key, String(value));
  return search.toString();
}
export async function readOrders(
  client: AdminClient,
  filters: OrderFilters & { status?: string; page?: number },
  signal?: AbortSignal,
) {
  return (await client.request(`/orders?${queryString({ ...filters, pageSize: 20 })}`, {
    signal,
  })) as OrdersPage;
}
export async function readOrder(client: AdminClient, id: string, signal?: AbortSignal) {
  return (await client.request(`/orders/${encodeURIComponent(id)}`, { signal })) as OrderDetail;
}
