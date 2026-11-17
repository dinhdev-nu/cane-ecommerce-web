/** One instance per mounted admin tree. No tokens, bodies or PII in storage/logs. */
export class AdminApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string | null;
  readonly fields: Readonly<Record<string, string>>;
  readonly currentStockQty: number | null;
  readonly retryAfter: string | null;
  constructor(
    status: number,
    code: string,
    requestId: string | null = null,
    fields: Readonly<Record<string, string>> = {},
    currentStockQty: number | null = null,
    retryAfter: string | null = null,
  ) {
    super("Admin request failed");
    this.name = "AdminApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.fields = fields;
    this.currentStockQty = currentStockQty;
    const seconds = retryAfter && /^\d+$/.test(retryAfter) ? Number(retryAfter) : NaN;
    this.retryAfter = Number.isSafeInteger(seconds) && seconds >= 0 ? String(seconds) : null;
  }
}

type SendOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH";
  body?: unknown;
  key?: string;
  signal?: AbortSignal;
  bootstrap?: boolean;
};
function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export class AdminClient {
  private csrf: string | null = null;
  private lifetime = new AbortController();
  private accessLost: (status: number) => void;
  constructor(accessLost: (status: number) => void = () => {}) {
    this.accessLost = accessLost;
  }
  onAccessLost(listener: (status: number) => void) {
    this.accessLost = listener;
  }

  reset() {
    this.csrf = null;
    this.lifetime.abort();
    this.lifetime = new AbortController();
  }

  async request(path: string, options: SendOptions = {}): Promise<unknown> {
    if (!path.startsWith("/") || path.includes("#") || path.includes("\\"))
      throw new TypeError("Invalid admin request path");
    const url = new URL(`/api/v1/admin${path}`, "https://same-origin.invalid");
    if (!url.pathname.startsWith("/api/v1/admin/"))
      throw new TypeError("Invalid admin request path");
    const method = options.method ?? "GET";
    if (method !== "GET" && !this.csrf) {
      try {
        await this.request("/me", { bootstrap: true, signal: options.signal });
      } catch (error) {
        if (!(error instanceof AdminApiError && error.status === 401)) throw error;
      }
      if (!this.csrf) throw new AdminApiError(0, "CSRF_UNAVAILABLE");
    }
    const headers = new Headers({ Accept: "application/json" });
    if (options.body !== undefined) headers.set("Content-Type", "application/json");
    if (method !== "GET" && this.csrf) headers.set("X-CSRF-Token", this.csrf);
    if (options.key) headers.set("Idempotency-Key", options.key);
    const timeout = AbortSignal.timeout(12000);
    const lifetime = this.lifetime.signal;
    try {
      const response = await fetch(url.pathname + url.search, {
        method,
        headers,
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: AbortSignal.any([lifetime, timeout, ...(options.signal ? [options.signal] : [])]),
      });
      if (lifetime.aborted) throw new DOMException("Aborted", "AbortError");
      const csrf = response.headers.get("X-CSRF-Token");
      if (csrf) this.csrf = csrf;
      if (response.status === 204) return null;
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        if (lifetime.aborted || options.signal?.aborted)
          throw new DOMException("Aborted", "AbortError");
        throw new AdminApiError(
          response.status,
          method === "GET" ? "INVALID_RESPONSE" : "RESULT_UNKNOWN",
        );
      }
      if (lifetime.aborted || options.signal?.aborted)
        throw new DOMException("Aborted", "AbortError");
      if (!response.ok) {
        const detail = record(record(body).error);
        const fields = Object.fromEntries(
          Object.entries(record(detail.fieldErrors)).filter(
            (entry): entry is [string, string] => typeof entry[1] === "string",
          ),
        );
        const stock = record(detail.current).stockQty;
        if (!options.bootstrap && (response.status === 401 || response.status === 403))
          this.accessLost(response.status);
        throw new AdminApiError(
          response.status,
          typeof detail.code === "string" ? detail.code : "REQUEST_FAILED",
          response.headers.get("X-Request-ID"),
          fields,
          Number.isSafeInteger(stock) ? (stock as number) : null,
          response.headers.get("Retry-After"),
        );
      }
      return body;
    } catch (error) {
      if (error instanceof AdminApiError || options.signal?.aborted || lifetime.aborted)
        throw error;
      throw new AdminApiError(0, method === "GET" ? "NETWORK" : "RESULT_UNKNOWN");
    }
  }
}
