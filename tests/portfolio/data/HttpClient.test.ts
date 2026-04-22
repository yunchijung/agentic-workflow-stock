/**
 * HttpClient — TDD tests (BEFORE implementation).
 *
 * Injectable HTTP abstraction. Default impl uses global fetch (Node 20+).
 * Baked-in policies: timeout, retry w/ exponential backoff for idempotent GET,
 * no retry for 4xx (client error).
 */
import { FetchHttpClient, HttpRequestError } from "../../../src/portfolio/data/HttpClient";

type FetchArgs = { url: string; init?: RequestInit };

function makeFakeFetch(
  responses: Array<Response | Error>,
  recorder?: FetchArgs[],
): typeof fetch {
  let idx = 0;
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    recorder?.push({ url, init });
    const next = responses[Math.min(idx, responses.length - 1)];
    idx += 1;
    if (next instanceof Error) throw next;
    return next;
  }) as typeof fetch;
}

function jsonResp(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("FetchHttpClient", () => {
  test("1. GET succeeds on 200 and parses JSON body", async () => {
    const rec: FetchArgs[] = [];
    const http = new FetchHttpClient({
      fetchImpl: makeFakeFetch([jsonResp(200, { ok: true })], rec),
      timeoutMs: 1000,
      maxRetries: 2,
    });
    const res = await http.get("https://example.test/api");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(rec[0].init?.method ?? "GET").toBe("GET");
  });

  test("2. GET retries on 5xx then succeeds (idempotent)", async () => {
    const rec: FetchArgs[] = [];
    const http = new FetchHttpClient({
      fetchImpl: makeFakeFetch(
        [jsonResp(503, { e: "busy" }), jsonResp(200, { ok: 1 })],
        rec,
      ),
      timeoutMs: 1000,
      maxRetries: 3,
      backoffBaseMs: 1,
    });
    const res = await http.get("https://example.test/api");
    expect(res.status).toBe(200);
    expect(rec.length).toBe(2);
  });

  test("3. GET does NOT retry on 4xx (client error)", async () => {
    const rec: FetchArgs[] = [];
    const http = new FetchHttpClient({
      fetchImpl: makeFakeFetch([jsonResp(400, { e: "bad" })], rec),
      timeoutMs: 1000,
      maxRetries: 3,
      backoffBaseMs: 1,
    });
    const res = await http.get("https://example.test/api");
    expect(res.status).toBe(400);
    expect(rec.length).toBe(1);
  });

  test("4. timeout throws HttpRequestError", async () => {
    const slowFetch: typeof fetch = (async () => {
      await new Promise((r) => setTimeout(r, 50));
      return jsonResp(200, { ok: 1 });
    }) as typeof fetch;
    const http = new FetchHttpClient({
      fetchImpl: slowFetch,
      timeoutMs: 5,
      maxRetries: 0,
      backoffBaseMs: 1,
    });
    await expect(http.get("https://example.test/api")).rejects.toBeInstanceOf(
      HttpRequestError,
    );
  });

  test("5. POST is NOT retried even on 5xx (non-idempotent by default)", async () => {
    const rec: FetchArgs[] = [];
    const http = new FetchHttpClient({
      fetchImpl: makeFakeFetch(
        [jsonResp(503, { e: "busy" }), jsonResp(200, { ok: 1 })],
        rec,
      ),
      timeoutMs: 1000,
      maxRetries: 3,
      backoffBaseMs: 1,
    });
    const res = await http.post("https://example.test/api", { a: 1 });
    expect(res.status).toBe(503);
    expect(rec.length).toBe(1);
  });
});
