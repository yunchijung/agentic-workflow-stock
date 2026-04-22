/**
 * HttpClient abstraction + default fetch-based impl.
 *
 * Tests: tests/portfolio/data/HttpClient.test.ts (written first).
 *
 * Rationale: real HTTP is hard to unit-test. All API clients accept an
 * HttpClient so tests inject mocks. Default impl uses Node 20+ `fetch`.
 * Policies: timeout via AbortController, retry on 5xx for GET (idempotent),
 * no retry on 4xx, no retry on POST by default.
 */
export interface HttpClient {
  get(url: string, opts?: RequestInit): Promise<Response>;
  post(url: string, body?: unknown, opts?: RequestInit): Promise<Response>;
}

export class HttpRequestError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "HttpRequestError";
  }
}

export interface FetchHttpClientOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxRetries?: number;
  backoffBaseMs?: number;
}

export class FetchHttpClient implements HttpClient {
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;
  private readonly backoffBaseMs: number;

  constructor(opts: FetchHttpClientOptions = {}) {
    this.fetchImpl =
      opts.fetchImpl ?? ((globalThis as { fetch?: typeof fetch }).fetch as typeof fetch);
    if (!this.fetchImpl) {
      throw new Error("fetch is not available; pass fetchImpl explicitly");
    }
    this.timeoutMs = opts.timeoutMs ?? 10_000;
    this.maxRetries = opts.maxRetries ?? 2;
    this.backoffBaseMs = opts.backoffBaseMs ?? 200;
  }

  async get(url: string, opts: RequestInit = {}): Promise<Response> {
    return this.sendWithRetry(url, { ...opts, method: "GET" }, true);
  }

  async post(url: string, body?: unknown, opts: RequestInit = {}): Promise<Response> {
    const init: RequestInit = {
      ...opts,
      method: "POST",
      body: body == null ? undefined : JSON.stringify(body),
      headers: {
        "content-type": "application/json",
        ...(opts.headers ?? {}),
      },
    };
    return this.sendWithRetry(url, init, false);
  }

  private async sendWithRetry(
    url: string,
    init: RequestInit,
    retryOn5xx: boolean,
  ): Promise<Response> {
    let lastErr: unknown;
    const attempts = retryOn5xx ? this.maxRetries + 1 : 1;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        const res = await this.sendOnce(url, init);
        if (retryOn5xx && res.status >= 500 && attempt < attempts - 1) {
          await this.sleep(this.backoffBaseMs * 2 ** attempt);
          continue;
        }
        return res;
      } catch (err) {
        lastErr = err;
        if (attempt < attempts - 1 && retryOn5xx) {
          await this.sleep(this.backoffBaseMs * 2 ** attempt);
          continue;
        }
        throw err instanceof HttpRequestError
          ? err
          : new HttpRequestError(`request failed: ${String(err)}`, err);
      }
    }
    throw new HttpRequestError(`exhausted retries: ${String(lastErr)}`, lastErr);
  }

  private async sendOnce(url: string, init: RequestInit): Promise<Response> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
    try {
      return await this.fetchImpl(url, { ...init, signal: ctrl.signal });
    } catch (err) {
      throw new HttpRequestError(`fetch aborted/failed (${this.timeoutMs}ms)`, err);
    } finally {
      clearTimeout(timer);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, ms));
  }
}
