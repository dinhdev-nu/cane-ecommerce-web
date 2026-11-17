import { AdminApiError, type AdminClient } from "@/services/http/admin/client";
import { parseSession } from "./types";

export async function readSession(client: AdminClient, signal?: AbortSignal) {
  try {
    return parseSession(await client.request("/me", { bootstrap: true, signal }));
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) return null;
    throw error;
  }
}
export async function login(client: AdminClient, username: string, password: string) {
  await client.request("/auth/login", {
    method: "POST",
    body: { username, password },
    bootstrap: true,
  });
  client.reset();
  return readSession(client);
}
export async function logout(client: AdminClient) {
  await client.request("/auth/logout", { method: "POST", body: {}, bootstrap: true });
  client.reset();
}
