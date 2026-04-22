/**
 * HyperClovaXProvider — NAVER Cloud HyperCLOVA X chat completion adapter.
 *
 * Tests: tests/portfolio/llm/llm.test.ts §2-§4.
 *
 * HR-01 rationale: HyperCLOVA X is Korean-native and data residency is
 * ap-northeast-2 (Seoul), satisfying ADR-056's Layer-1 posture (domestic
 * processing, Korean finance domain fidelity).
 *
 * URL   : https://clovastudio.stream.ntruss.com/testapp/v1/chat-completions/{appId}
 * Auth  : X-NCP-APIGW-API-KEY-ID + X-NCP-APIGW-API-KEY
 * Shape : { messages: [{role, content}], maxTokens, temperature }
 *         response.result.message.content
 *
 * Secret safety: this class NEVER writes the API key value into error
 * messages. Only the key *id* may leak (it is a public identifier).
 */
import type { HttpClient } from "../data/HttpClient";
import {
  LlmAuthError,
  LlmError,
  LlmProvider,
  LlmRateLimitError,
  LlmRequest,
  LlmResponse,
} from "./types";

const DEFAULT_BASE_URL = "https://clovastudio.stream.ntruss.com";

export interface HyperClovaXConfig {
  http: HttpClient;
  apiKeyId: string;
  apiKey: string;
  appId: string;
  baseUrl?: string;
  model?: string;
}

export class HyperClovaXProvider implements LlmProvider {
  public readonly id = "hyperclova-x" as const;
  private readonly http: HttpClient;
  private readonly apiKeyId: string;
  private readonly apiKey: string;
  private readonly appId: string;
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(cfg: HyperClovaXConfig) {
    this.http = cfg.http;
    this.apiKeyId = cfg.apiKeyId;
    this.apiKey = cfg.apiKey;
    this.appId = cfg.appId;
    this.baseUrl = cfg.baseUrl ?? DEFAULT_BASE_URL;
    this.model = cfg.model ?? "HCX-003";
  }

  async generate(req: LlmRequest): Promise<LlmResponse> {
    const url = `${this.baseUrl}/testapp/v1/chat-completions/${this.appId}`;
    const body: Record<string, unknown> = {
      messages: [
        ...(req.system ? [{ role: "system", content: req.system }] : []),
        ...req.messages,
      ],
      temperature: req.temperature ?? 0.2,
      maxTokens: req.maxTokens ?? 512,
    };
    const res = await this.http.post(url, body, {
      headers: {
        "X-NCP-APIGW-API-KEY-ID": this.apiKeyId,
        "X-NCP-APIGW-API-KEY": this.apiKey,
        "content-type": "application/json",
      },
    });
    if (res.status === 401 || res.status === 403) throw new LlmAuthError(res.status);
    if (res.status === 429) throw new LlmRateLimitError(res.status);
    if (!res.ok) {
      throw new LlmError(`HyperCLOVA X error (status=${res.status})`, res.status);
    }
    const parsed = (await res.json()) as {
      status?: { code?: string };
      result?: { message?: { content?: string } };
    };
    const content = parsed?.result?.message?.content ?? "";
    return {
      content,
      model: this.model,
      finishReason: "stop",
    };
  }
}
