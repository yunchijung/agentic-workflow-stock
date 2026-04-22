/**
 * ClaudeProvider — Anthropic Claude Messages API adapter.
 *
 * Tests: tests/portfolio/llm/llm.test.ts §5-§6.
 *
 * Role: secondary evaluator for Gate Stage 2 and edge-case classification
 * on anonymized tokens only (ADR-056 data posture).
 *
 * URL   : https://api.anthropic.com/v1/messages
 * Auth  : x-api-key + anthropic-version
 * Shape : { model, max_tokens, system, messages: [...] }
 *         response.content[0].text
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

const DEFAULT_BASE_URL = "https://api.anthropic.com";
const DEFAULT_ANTHROPIC_VERSION = "2023-06-01";

export interface ClaudeConfig {
  http: HttpClient;
  apiKey: string;
  model: string;
  baseUrl?: string;
  anthropicVersion?: string;
}

export class ClaudeProvider implements LlmProvider {
  public readonly id = "claude" as const;
  private readonly http: HttpClient;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseUrl: string;
  private readonly anthropicVersion: string;

  constructor(cfg: ClaudeConfig) {
    this.http = cfg.http;
    this.apiKey = cfg.apiKey;
    this.model = cfg.model;
    this.baseUrl = cfg.baseUrl ?? DEFAULT_BASE_URL;
    this.anthropicVersion = cfg.anthropicVersion ?? DEFAULT_ANTHROPIC_VERSION;
  }

  async generate(req: LlmRequest): Promise<LlmResponse> {
    const url = `${this.baseUrl}/v1/messages`;
    const body: Record<string, unknown> = {
      model: this.model,
      max_tokens: req.maxTokens ?? 512,
      temperature: req.temperature ?? 0.2,
      ...(req.system ? { system: req.system } : {}),
      messages: req.messages.map((m) => ({
        role: m.role === "system" ? "user" : m.role,
        content: m.content,
      })),
    };
    const res = await this.http.post(url, body, {
      headers: {
        "x-api-key": this.apiKey,
        "anthropic-version": this.anthropicVersion,
        "content-type": "application/json",
      },
    });
    if (res.status === 401 || res.status === 403) throw new LlmAuthError(res.status);
    // Anthropic uses 429 (rate) and 529 (overloaded) — both map to rate-limit.
    if (res.status === 429 || res.status === 529) throw new LlmRateLimitError(res.status);
    if (!res.ok) {
      throw new LlmError(`Claude error (status=${res.status})`, res.status);
    }
    const parsed = (await res.json()) as {
      content?: Array<{ type: string; text?: string }>;
      stop_reason?: string;
    };
    const content = (parsed.content ?? [])
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("");
    const finishReason =
      parsed.stop_reason === "max_tokens"
        ? "length"
        : parsed.stop_reason === "end_turn" || parsed.stop_reason === "stop_sequence"
          ? "stop"
          : "stop";
    return { content, model: this.model, finishReason };
  }
}
