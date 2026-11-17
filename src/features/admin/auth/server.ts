import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { parseSession } from "./types";

/** UX guard only. Every API read/write independently authenticates the current SQL session. */
export async function requireAdminSession() {
  const token = (await cookies()).get("__Host-cane-session")?.value;
  if (!token) redirect("/admin/login");
  const configured = process.env.CANE_API_UPSTREAM;
  if (!configured) throw new Error("Admin service is unavailable");
  const origin = new URL(configured);
  if (
    !["http:", "https:"].includes(origin.protocol) ||
    origin.username ||
    origin.password ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash
  )
    throw new Error("Invalid trusted API origin");
  const response = await fetch(`${origin.origin}/api/v1/admin/me`, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json", Cookie: `__Host-cane-session=${token}` },
  });
  if (response.status === 401) redirect("/admin/login");
  if (!response.ok) throw new Error("Admin service is unavailable");
  return parseSession(await response.json());
}
