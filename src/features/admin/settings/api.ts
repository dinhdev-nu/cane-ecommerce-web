import type { AdminClient } from "@/services/http/admin/client";
import type { Settings, SettingsValues } from "./types";
export async function readSettings(client: AdminClient, signal?: AbortSignal) {
  return (await client.request("/settings", { signal })) as Settings;
}
export async function saveSettings(client: AdminClient, values: Partial<SettingsValues>) {
  return (await client.request("/settings", { method: "PUT", body: { values } })) as Settings;
}
