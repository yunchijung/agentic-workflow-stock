/**
 * LLM Provider canonical types — I-2 Part C.
 *
 * Tests: tests/portfolio/llm/llm.test.ts (written first).
 *
 * This is the server/domain-layer SOT for the LlmProvider contract.
 * The UI-layer file `apps/web/lib/llm-provider.ts` re-exports these types
 * and adds React Context glue.
 *
 * Design:
 *   - Structural interface (`LlmProvider`) so stubs, real adapters, and
 *     decorators (`GatedLlmProvider`) are interchangeable.
 *   - Request shape is message-list based (OpenAI/Claude/HyperCLOVA X all
 *     converge on this). `system` is separated so adapters can route to
 *     vendor-specific slots.
 *   - `finishReason` is a narrow enum to enable retry/truncation policies.
 *   - `refused` flag lets the Gate decorator return a safe refusal without
 *     masquerading as a real LLM answer.
 */

export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface LlmRequest {
  messages: ChatMessage[];
  system?: string;
  /** 0..1 — adapter may clamp if vendor-specific limits differ. */
  temperature?: number;
  maxTokens?: number;
}

export type FinishReason = "stop" | "length" | "filter" | "error";

export interface LlmResponse {
  content: string;
  model: string;
  finishReason: FinishReason;
  /**
   * True when the response was synthesized by the Gate decorator as a
   * safe refusal (NOT a real LLM answer). UI can key off this to render
   * the disclaimer style.
   */
  refused?: boolean;
}

export type LlmProviderId = "hyperclova-x" | "claude" | "stub" | "gated";

export interface LlmProvider {
  readonly id: LlmProviderId;
  generate(req: LlmRequest): Promise<LlmResponse>;
}

/** Base class for typed LLM errors. No secret/api-key material in `message`. */
export class LlmError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = "LlmError";
  }
}
export class LlmAuthError extends LlmError {
  constructor(status = 401) {
    super(`LLM authentication failed (status=${status})`, status);
    this.name = "LlmAuthError";
  }
}
export class LlmRateLimitError extends LlmError {
  constructor(status = 429) {
    super(`LLM rate-limited (status=${status})`, status);
    this.name = "LlmRateLimitError";
  }
}
export class LlmTimeoutError extends LlmError {
  constructor(ms: number) {
    super(`LLM request timed out after ${ms}ms`);
    this.name = "LlmTimeoutError";
  }
}
