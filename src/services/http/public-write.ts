/** Public writes carry no staff credentials. Ambiguous responses must be retried with the original key/body. */
export class PublicWriteError extends Error {
  readonly status: number;
  readonly detail: unknown;
  readonly requestId: string | null;
  readonly retryAfter: number;
  constructor(status: number, detail: unknown, requestId: string | null, retryAfter: number) {
    super("The request could not be confirmed.");
    this.name = "PublicWriteError";
    this.status = status;
    this.detail = detail;
    this.requestId = requestId;
    this.retryAfter = retryAfter;
  }
}

export async function publicPost(
  path: `/${string}`,
  body: unknown,
  options: { signal?: AbortSignal; key?: string; timeoutMs?: number } = {},
): Promise<unknown> {
  const timeout = AbortSignal.timeout(options.timeoutMs ?? 5_000);
  const response = await fetch(`/api/v1${path}`, {
    method: "POST",
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(options.key ? { "Idempotency-Key": options.key } : {}),
    },
    body: JSON.stringify(body),
    signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
  });
  const requestId = response.headers.get("x-request-id");
  const retry = response.headers.get("retry-after");
  const retryAfter =
    retry && /^\d+$/.test(retry) && Number.isSafeInteger(Number(retry)) ? Number(retry) : 0;
  let value: unknown;
  try {
    value = await response.json();
  } catch {
    throw new PublicWriteError(response.ok ? 0 : response.status, null, requestId, retryAfter);
  }
  if (!response.ok) throw new PublicWriteError(response.status, value, requestId, retryAfter);
  return value;
}
