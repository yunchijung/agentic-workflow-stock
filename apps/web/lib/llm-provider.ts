/**
 * LlmProvider — typed seam for Chat Drawer's LLM dependency.
 *
 * I-2 Part C: the stub is now wrapped through GatedLlmProvider (domain-layer
 * decorator from `src/portfolio/llm`) so EVERY provider — stub, real, or
 * future — is Gate-enforced on both input and output. This implements the
 * P-3 verification advisory that `LlmProvider` did not intrinsically force
 * the Gate pre-check.
 *
 * Two-layer interface:
 *   - UI layer (this file): `send(ChatMessage[]) → ChatMessage` (React-friendly)
 *   - Domain layer (`src/portfolio/llm/types.ts`): `generate(LlmRequest) → LlmResponse`
 * The `adaptToUi()` bridge below converts between the two so the ChatDrawer
 * does not need to know about `system` / `finishReason` / `refused`.
 *
 * Vendor selection (HR-01 provisional accept: HyperCLOVA X primary + Claude secondary):
 *   createLlmProvider({ vendor: 'hyperclova-x', apiKey })  — production primary
 *   createLlmProvider({ vendor: 'claude', apiKey })        — secondary evaluator
 *   createLlmProvider({ vendor: 'stub' })                  — default, dev safety
 */
"use client";
import { createContext, useContext } from "react";
import {
  LlmProvider as DomainLlmProvider,
  LlmRequest,
  LlmResponse,
} from "../../../src/portfolio/llm/types";
import {
  GatedLlmProvider,
  GatedLlmProviderOptions,
} from "../../../src/portfolio/llm/GatedLlmProvider";
import { HyperClovaXProvider } from "../../../src/portfolio/llm/HyperClovaXProvider";
import { ClaudeProvider } from "../../../src/portfolio/llm/ClaudeProvider";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface LlmProvider {
  readonly id: "hyperclova-x" | "claude" | "stub" | "gated";
  send(messages: ChatMessage[]): Promise<ChatMessage>;
}

/** Domain-level stub used when no vendor config is present. Gate decorator wraps it. */
class DomainStubProvider implements DomainLlmProvider {
  public readonly id = "stub" as const;
  async generate(_req: LlmRequest): Promise<LlmResponse> {
    await new Promise((r) => setTimeout(r, 10));
    return {
      content:
        "이 정보는 객관적 기준에 따른 필터 결과이며 개별 투자 권유가 아닙니다. " +
        "구체적인 데이터 해석이 필요하시면 스크리너나 벤치마크 위젯을 이용해 주세요.",
      model: "stub",
      finishReason: "stop",
    };
  }
}

/** UI-facing shim: bridges UI `send(ChatMessage[])` onto domain `generate(LlmRequest)`. */
function adaptToUi(domain: DomainLlmProvider): LlmProvider {
  return {
    id: domain.id,
    async send(messages: ChatMessage[]): Promise<ChatMessage> {
      const req: LlmRequest = {
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      };
      const reply = await domain.generate(req);
      return { role: "assistant", content: reply.content };
    },
  };
}

export type LlmVendor = "hyperclova-x" | "claude" | "stub";
export interface CreateLlmProviderOptions {
  vendor?: LlmVendor;
  apiKey?: string;
  /** Override Gate refusal language. Default matches UI locale (ko). */
  language?: "ko" | "en";
  audit?: GatedLlmProviderOptions["audit"];
}

/**
 * Factory that returns a Gate-wrapped UI provider. Gate is ALWAYS on — no
 * bypass path — so every call site downstream (ChatDrawer + any future
 * consumer) inherits the Layer-1 posture guaranteed by ADR-056.
 */
export function createLlmProvider(
  opts: CreateLlmProviderOptions = {},
): LlmProvider {
  const vendor = opts.vendor ?? "stub";
  let base: DomainLlmProvider;
  if (vendor === "hyperclova-x") {
    if (!opts.apiKey) throw new Error("HyperCLOVA X requires apiKey");
    base = new HyperClovaXProvider({ apiKey: opts.apiKey });
  } else if (vendor === "claude") {
    if (!opts.apiKey) throw new Error("Claude requires apiKey");
    base = new ClaudeProvider({ apiKey: opts.apiKey });
  } else {
    base = new DomainStubProvider();
  }
  const gated = new GatedLlmProvider(base, {
    language: opts.language ?? "ko",
    audit: opts.audit,
    // UI prefers a graceful refusal message over an exception, so inline
    // ChatDrawer disclaimer rendering stays the single source of disclaimer
    // styling even when input-blocks originate from the decorator.
    throwOnInputBlock: false,
  });
  return adaptToUi(gated);
}

/** Legacy name for UI tests + pre-Part-C consumers. Gate-wrapped stub. */
export class StubLlmProvider implements LlmProvider {
  public readonly id = "stub" as const;
  private readonly inner = createLlmProvider({ vendor: "stub" });
  send(messages: ChatMessage[]): Promise<ChatMessage> {
    return this.inner.send(messages);
  }
}

export const LlmProviderContext = createContext<LlmProvider>(
  new StubLlmProvider(),
);

export function useLlmProvider(): LlmProvider {
  return useContext(LlmProviderContext);
}
