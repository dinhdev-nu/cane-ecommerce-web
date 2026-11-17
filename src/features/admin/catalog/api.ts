import type { AdminClient } from "@/services/http/admin/client";
import { queryString } from "@/features/admin/orders/api";
import type { Page } from "@/features/admin/orders/types";
import type { AdminSku, Movement } from "./types";
import { adminProduct } from "@/config/admin/catalog";
export async function readSkus(client: AdminClient, signal?: AbortSignal) {
  const result = (await client.request("/skus", { signal })) as {
    items: AdminSku[];
    serverTime: string;
  };
  return {
    ...result,
    items: result.items.map((item) => {
      const product = adminProduct(item.sku);
      return { ...item, name: product.name, unitLabel: product.unitLabel };
    }),
  };
}
export async function readMovements(
  client: AdminClient,
  filters: { sku?: string; orderId?: string; reason?: string; page?: number },
  signal?: AbortSignal,
) {
  return (await client.request(`/stock-movements?${queryString({ ...filters, pageSize: 20 })}`, {
    signal,
  })) as Page<Movement>;
}
