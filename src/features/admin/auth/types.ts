export type AdminUser = { id: string; username: string; role: "owner" | "operator" };
export type AdminSession = {
  user: AdminUser;
  permissions: { canConfirmBank: boolean };
  sessionExpiresAt: string;
};

export function parseSession(input: unknown): AdminSession {
  if (!input || typeof input !== "object") throw new TypeError("Invalid session");
  const value = input as Record<string, unknown>;
  const user = value.user as Record<string, unknown> | null;
  const permissions = value.permissions as Record<string, unknown> | null;
  if (
    !user ||
    typeof user.id !== "string" ||
    typeof user.username !== "string" ||
    (user.role !== "owner" && user.role !== "operator") ||
    !permissions ||
    typeof permissions.canConfirmBank !== "boolean" ||
    typeof value.sessionExpiresAt !== "string" ||
    !Number.isFinite(Date.parse(value.sessionExpiresAt))
  )
    throw new TypeError("Invalid session");
  return {
    user: { id: user.id, username: user.username, role: user.role },
    permissions: { canConfirmBank: permissions.canConfirmBank },
    sessionExpiresAt: value.sessionExpiresAt,
  };
}
