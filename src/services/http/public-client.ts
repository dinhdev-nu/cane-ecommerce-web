export class PublicApiError extends Error {
  readonly code: string;
  readonly requestId: string | null;
  constructor(code: string, requestId: string | null = null) {
    super("Store information is temporarily unavailable.");
    this.name = "PublicApiError";
    this.code = code;
    this.requestId = requestId;
  }
}

/** Public reads only. Abort includes body parsing, and no cookies or credentials are needed. */
export async function publicGet(path: "/shop" | "/prices", signal?: AbortSignal): Promise<unknown> {
  const timeout = AbortSignal.timeout(5000);
  const response = await fetch(`/api/v1${path}`, {
    method: "GET",
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    headers: { Accept: "application/json" },
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const requestId = response.headers.get("x-request-id");
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new PublicApiError("INVALID_RESPONSE", requestId);
  }
  if (!response.ok) {
    const detail = body && typeof body === "object" && "error" in body ? body.error : null;
    const code =
      detail && typeof detail === "object" && "code" in detail && typeof detail.code === "string"
        ? detail.code
        : `HTTP_${response.status}`;
    const bodyId =
      detail &&
      typeof detail === "object" &&
      "requestId" in detail &&
      typeof detail.requestId === "string"
        ? detail.requestId
        : null;
    throw new PublicApiError(code, requestId ?? bodyId);
  }
  return body;
}
