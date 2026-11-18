import type { AdminClient } from "@/services/http/admin/client";
import { queryString } from "@/features/admin/orders/api";
import type { Page, Payment } from "@/features/admin/orders/types";
export async function readPayments(
  client: AdminClient,
  filters: { orderId?: string; needsReview?: string; page?: number; pageSize?: number },
  signal?: AbortSignal,
) {
  return (await client.request(
    `/payments?${queryString({ ...filters, pageSize: filters.pageSize ?? 20 })}`,
    { signal },
  )) as Page<Payment>;
}
export async function readPaymentFresh(
  client: AdminClient,
  id: string,
  signal?: AbortSignal,
  orderId?: string,
) {
  for (let page = 1; ; page++) {
    const result = await readPayments(client, { page, pageSize: 100, orderId }, signal);
    const payment = result.items.find((item) => item.id === id);
    if (payment) return payment;
    if (page * result.pageSize >= result.total) break;
  }
  throw new Error("Khoản thu đã thay đổi. Hãy tải lại danh sách.");
}
