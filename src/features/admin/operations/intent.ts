import { AdminApiError, type AdminClient } from "@/services/http/admin/client";
export type WriteIntent = Readonly<{ path: string; body: string; key: string }>;
export function createIntent(path: string, body: unknown): WriteIntent {
  return Object.freeze({ path, body: JSON.stringify(body), key: crypto.randomUUID() });
}
export async function sendIntent(client: AdminClient, intent: WriteIntent) {
  return client.request(intent.path, {
    method: "POST",
    body: JSON.parse(intent.body),
    key: intent.key,
  });
}
export function uncertain(error: unknown) {
  return (
    error instanceof AdminApiError && ["RESULT_UNKNOWN", "REQUEST_IN_PROGRESS"].includes(error.code)
  );
}
