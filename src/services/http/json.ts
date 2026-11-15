export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new TypeError("Invalid API object");
  return value as Record<string, unknown>;
}
export function nullableText(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== "string") throw new TypeError("Invalid API text");
  return value;
}
export function boolean(value: unknown): boolean {
  if (typeof value !== "boolean") throw new TypeError("Invalid API boolean");
  return value;
}
