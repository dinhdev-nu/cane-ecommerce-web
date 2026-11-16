export class GuestApiError extends Error {
  readonly code: string;
  readonly requestId: string | null;
  constructor(code: string, requestId: string | null = null) {
    super("The order could not be loaded.");
    this.name = "GuestApiError";
    this.code = code;
    this.requestId = requestId;
  }
}

/** Bearer is memory-only. No cookies, redirects, token URL or provider diagnostics. */
export async function guestRequest(
  path: "/guest/order" | "/guest/order/cancel-request",
  token: string,
  options: { signal?: AbortSignal; body?: { reason: string | null } } = {},
): Promise<unknown> {
  const signal = AbortSignal.any([
    AbortSignal.timeout(10000),
    ...(options.signal ? [options.signal] : []),
  ]);
  try {
    const response = await fetch(`/api/v1${path}`, {
      method: options.body ? "POST" : "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      signal,
    });
    const requestId = response.headers.get("x-request-id");
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      throw new GuestApiError("INVALID_RESPONSE", requestId);
    }
    if (!response.ok) {
      const detail = body && typeof body === "object" && "error" in body ? body.error : null;
      const code =
        detail && typeof detail === "object" && "code" in detail && typeof detail.code === "string"
          ? detail.code
          : `HTTP_${response.status}`;
      throw new GuestApiError(code, requestId);
    }
    return body;
  } catch (error) {
    if (options.signal?.aborted) throw new DOMException("Order session ended", "AbortError");
    if (error instanceof GuestApiError) throw error;
    // Fetch/parse errors must not retain Request/Response objects or bearer-bearing diagnostics.
    throw new GuestApiError("NETWORK_ERROR");
  }
}
