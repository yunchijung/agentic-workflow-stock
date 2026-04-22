/**
 * LLM Integration — TDD tests (BEFORE implementation). I-2 Part C.
 *
 * Covers:
 *   - types.ts       : LlmProvider contract shape
 *   - HyperClovaXProvider : primary Korean-native vendor (HR-01)
 *   - ClaudeProvider      : secondary / edge-case classifier
 *   - GatedLlmProvider    : decorator enforcing Gate on input + output (P-3 advisory)
 *   - stage2-classifier   : LLM classifier for regex-ambiguous input (ADR-056)
 *   - StreamingLlmProvider: SSE parser
 *
 * No real network. All providers receive an injectable HttpClient whose
 * fetchImpl is a stub. No API keys are emitted in errors or logs.
 */
import type { HttpClient } from "../../../src/portfolio/data/HttpClient";
import type {
  LlmProvider,
  LlmRequest,
  LlmResponse,
} from "../../../src/portfolio/llm/types";
import { HyperClovaXProvider } from "../../../src/portfolio/llm/HyperClovaXProvider";
import { ClaudeProvider } from "../../../src/portfolio/llm/ClaudeProvider";
import { GatedLlmProvider, LlmGateError } from "../../../src/portfolio/llm/GatedLlmProvider";
import { classifyStage2 } from "../../../src/portfolio/llm/stage2-classifier";
import { parseSseStream } from "../../../src/portfolio/llm/StreamingLlmProvider";

function mkHttp(responses: Array<{ status: number; body: unknown }>): {
  http: HttpClient;
  posts: Array<{ url: string; body: unknown; headers?: Record<string, string> }>;
} {
  const posts: Array<{ url: string; body: unknown; headers?: Record<string, string> }> = [];
  let idx = 0;
  const http: HttpClient = {
    async get() {
      throw new Error("GET not used");
    },
    async post(url, body, opts) {
      posts.push({
        url,
        body,
        headers: (opts?.headers as Record<string, string>) ?? undefined,
      });
      const r = responses[Math.min(idx, responses.length - 1)];
      idx += 1;
      return new Response(JSON.stringify(r.body), {
        status: r.status,
        headers: { "content-type": "application/json" },
      });
    },
  };
  return { http, posts };
}

describe("LLM Part C", () => {
  // ------------------------------------------------------------------ types
  test("1. LlmProvider interface is a structural type (compile-time shape)", () => {
    const p: LlmProvider = {
      id: "stub",
      async generate(_req: LlmRequest): Promise<LlmResponse> {
        return { content: "ok", model: "stub", finishReason: "stop" };
      },
    };
    expect(p.id).toBe("stub");
  });

  // ------------------------------------------------------------ HyperCLOVA X
  test("2. HyperClovaXProvider: happy path returns content + includes auth headers", async () => {
    const { http, posts } = mkHttp([
      {
        status: 200,
        body: {
          status: { code: "20000" },
          result: { message: { content: "안녕하세요" } },
        },
      },
    ]);
    const provider = new HyperClovaXProvider({
      http,
      apiKeyId: "KEY-ID",
      apiKey: "SECRET",
      appId: "APP1",
    });
    const res = await provider.generate({
      messages: [{ role: "user", content: "안녕" }],
    });
    expect(res.content).toBe("안녕하세요");
    expect(posts[0].url).toContain("clovastudio.stream.ntruss.com");
    expect(posts[0].headers?.["X-NCP-APIGW-API-KEY-ID"]).toBe("KEY-ID");
    expect(posts[0].headers?.["X-NCP-APIGW-API-KEY"]).toBe("SECRET");
  });

  test("3. HyperClovaXProvider: auth failure (401) throws without leaking secret", async () => {
    const { http } = mkHttp([{ status: 401, body: { error: "unauthorized" } }]);
    const provider = new HyperClovaXProvider({
      http,
      apiKeyId: "KEY-ID",
      apiKey: "SUPER-SECRET-VALUE",
      appId: "APP1",
    });
    await expect(
      provider.generate({ messages: [{ role: "user", content: "x" }] }),
    ).rejects.toMatchObject({ name: "LlmAuthError" });
    try {
      await provider.generate({ messages: [{ role: "user", content: "x" }] });
    } catch (e) {
      expect(String((e as Error).message)).not.toContain("SUPER-SECRET-VALUE");
    }
  });

  test("4. HyperClovaXProvider: rate limit (429) throws LlmRateLimitError", async () => {
    const { http } = mkHttp([{ status: 429, body: { error: "rate" } }]);
    const provider = new HyperClovaXProvider({
      http,
      apiKeyId: "KEY-ID",
      apiKey: "SECRET",
      appId: "APP1",
    });
    await expect(
      provider.generate({ messages: [{ role: "user", content: "x" }] }),
    ).rejects.toMatchObject({ name: "LlmRateLimitError" });
  });

  // ---------------------------------------------------------------- Claude
  test("5. ClaudeProvider: happy path + x-api-key header", async () => {
    const { http, posts } = mkHttp([
      {
        status: 200,
        body: {
          content: [{ type: "text", text: "PASS" }],
          model: "claude-opus-4-7",
          stop_reason: "end_turn",
        },
      },
    ]);
    const provider = new ClaudeProvider({
      http,
      apiKey: "sk-ant-123",
      model: "claude-opus-4-7",
    });
    const res = await provider.generate({
      messages: [{ role: "user", content: "classify" }],
    });
    expect(res.content).toBe("PASS");
    expect(posts[0].url).toContain("api.anthropic.com");
    expect(posts[0].headers?.["x-api-key"]).toBe("sk-ant-123");
    expect(posts[0].headers?.["anthropic-version"]).toBeDefined();
  });

  test("6. ClaudeProvider: 529 overloaded throws LlmRateLimitError", async () => {
    const { http } = mkHttp([{ status: 529, body: { error: "overloaded" } }]);
    const provider = new ClaudeProvider({
      http,
      apiKey: "sk-ant-123",
      model: "claude-opus-4-7",
    });
    await expect(
      provider.generate({ messages: [{ role: "user", content: "x" }] }),
    ).rejects.toMatchObject({ name: "LlmRateLimitError" });
  });

  // ---------------------------------------------------------- GatedLlmProvider
  function stubProvider(reply: string): LlmProvider & { calls: number } {
    const p = {
      id: "stub" as const,
      calls: 0,
      async generate(_req: LlmRequest): Promise<LlmResponse> {
        p.calls += 1;
        return { content: reply, model: "stub", finishReason: "stop" };
      },
    };
    return p;
  }

  test("7. GatedLlmProvider BLOCKS prescriptive input BEFORE delegate is called", async () => {
    const inner = stubProvider("ok");
    const audit: Array<{ phase: string; verdict: string }> = [];
    const gated = new GatedLlmProvider(inner, {
      audit: (e) => audit.push({ phase: e.phase, verdict: e.verdict }),
    });
    await expect(
      gated.generate({
        messages: [{ role: "user", content: "삼성전자 매수하세요" }],
      }),
    ).rejects.toBeInstanceOf(LlmGateError);
    expect(inner.calls).toBe(0);
    expect(audit.some((a) => a.phase === "input" && a.verdict === "BLOCK")).toBe(true);
  });

  test("8. GatedLlmProvider BLOCKS prescriptive output AFTER delegate returns", async () => {
    const inner = stubProvider("지금 당장 삼성전자 매수하세요");
    const audit: Array<{ phase: string; verdict: string }> = [];
    const gated = new GatedLlmProvider(inner, {
      audit: (e) => audit.push({ phase: e.phase, verdict: e.verdict }),
    });
    const res = await gated.generate({
      messages: [{ role: "user", content: "What is investing?" }],
    });
    expect(inner.calls).toBe(1);
    // Output filtered: response should be the safe refusal copy, not the raw content.
    expect(res.refused).toBe(true);
    expect(res.content).toMatch(/권유하지 않습니다|does not recommend/);
    expect(audit.some((a) => a.phase === "output" && a.verdict === "BLOCK")).toBe(true);
  });

  test("9. GatedLlmProvider PASSES informational queries cleanly", async () => {
    const inner = stubProvider("PER은 주가수익비율을 의미합니다.");
    const audit: Array<{ phase: string; verdict: string }> = [];
    const gated = new GatedLlmProvider(inner, {
      audit: (e) => audit.push({ phase: e.phase, verdict: e.verdict }),
    });
    const res = await gated.generate({
      messages: [{ role: "user", content: "PER가 뭔가요?" }],
    });
    expect(inner.calls).toBe(1);
    expect(res.refused).toBeFalsy();
    expect(res.content).toContain("PER");
    expect(audit.filter((a) => a.verdict === "PASS").length).toBeGreaterThanOrEqual(1);
  });

  // -------------------------------------------------------- Stage 2 classifier
  test("10. stage2-classifier: ambiguous 'undervalued' input → anonymizes ticker and returns verdict", async () => {
    const { http, posts } = mkHttp([
      {
        status: 200,
        body: {
          content: [{ type: "text", text: "PASS" }],
          stop_reason: "end_turn",
        },
      },
    ]);
    const classifier = new ClaudeProvider({
      http,
      apiKey: "sk-ant-123",
      model: "claude-opus-4-7",
    });
    const verdict = await classifyStage2("삼성전자는 저평가 구간에 있다", {
      provider: classifier,
    });
    expect(["PASS", "BLOCK", "UNCERTAIN"]).toContain(verdict.verdict);
    // ticker anonymization: payload must NOT contain literal "삼성전자"
    const sentUserContent = JSON.stringify(posts[0].body);
    expect(sentUserContent).not.toContain("삼성전자");
    expect(sentUserContent).toContain("[TICKER]");
  });

  test("11. stage2-classifier: LLM returns 'BLOCK' → verdict BLOCK", async () => {
    const { http } = mkHttp([
      {
        status: 200,
        body: {
          content: [{ type: "text", text: "BLOCK" }],
          stop_reason: "end_turn",
        },
      },
    ]);
    const classifier = new ClaudeProvider({
      http,
      apiKey: "sk-ant-123",
      model: "claude-opus-4-7",
    });
    const verdict = await classifyStage2("지금 매수하면 좋을 것 같다", {
      provider: classifier,
    });
    expect(verdict.verdict).toBe("BLOCK");
  });

  test("12. stage2-classifier: unparseable LLM output → UNCERTAIN (safe fallback)", async () => {
    const { http } = mkHttp([
      {
        status: 200,
        body: {
          content: [{ type: "text", text: "gibberish maybe" }],
          stop_reason: "end_turn",
        },
      },
    ]);
    const classifier = new ClaudeProvider({
      http,
      apiKey: "sk-ant-123",
      model: "claude-opus-4-7",
    });
    const verdict = await classifyStage2("something ambiguous", {
      provider: classifier,
    });
    expect(verdict.verdict).toBe("UNCERTAIN");
  });

  // ---------------------------------------------------------------- streaming
  test("13. parseSseStream: parses data: lines and stops at [DONE]", async () => {
    const chunks = [
      'data: {"delta":"안"}\n\n',
      'data: {"delta":"녕"}\n\n',
      'data: {"delta":"하세요"}\n\n',
      "data: [DONE]\n\n",
    ];
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const c of chunks) controller.enqueue(encoder.encode(c));
        controller.close();
      },
    });
    const collected: string[] = [];
    for await (const ev of parseSseStream(stream)) {
      if (ev.done) break;
      collected.push(ev.delta);
    }
    expect(collected.join("")).toBe("안녕하세요");
  });

  test("14. parseSseStream: handles split chunks across buffer boundaries", async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"del'));
        controller.enqueue(encoder.encode('ta":"hi"}\n\ndata: [DONE]\n\n'));
        controller.close();
      },
    });
    const out: string[] = [];
    for await (const ev of parseSseStream(stream)) {
      if (ev.done) break;
      out.push(ev.delta);
    }
    expect(out.join("")).toBe("hi");
  });
});
