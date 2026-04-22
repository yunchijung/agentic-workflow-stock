/**
 * GatedLlmProvider — decorator that enforces Prescriptive-Advice Gate on
 * BOTH input and output of any wrapped LlmProvider. Addresses P-3
 * verification advisory (`LlmProvider` interface did not intrinsically
 * force Gate pre-checks).
 *
 * Tests: tests/portfolio/llm/llm.test.ts §7-§9.
 *
 * ADR-056 posture:
 *   Layer-1 information-service compliance REQUIRES that no prescriptive
 *   output reaches the user. A decorator centralizes this obligation so
 *   future consumers outside ChatDrawer cannot forget it.
 *
 * Enforcement (double-sided):
 *   1. Pre-call : classifyStage1 on the last user message.
 *      BLOCK  → LlmGateError thrown; delegate NOT called.
 *   2. Post-call: classifyStage1 on the assistant content.
 *      BLOCK  → response replaced with safe refusal + disclaimer;
 *               `refused: true` flag set.
 *
 * Audit:
 *   Every call emits audit records (input phase + output phase). The
 *   audit sink is injectable; default is a no-op. I-4 will wire this to
 *   observability.
 *
 * Note on Stage 2:
 *   For `PASS_WITH_WARNING` verdicts the decorator currently forwards
 *   to the delegate (Stage 1 regex has not escalated). Wiring the async
 *   Stage 2 classifier in the pre-call path is an I-4 follow-up; it
 *   requires an LLM handle which would re-enter the gate. The stage2
 *   classifier module is delivered in this part so I-4 can wire it
 *   without new design.
 */
import { classifyStage1 } from "../gate/stage1";
import { LlmError, LlmProvider, LlmRequest, LlmResponse } from "./types";

export const GATE_REFUSAL_COPY_KO =
  "죄송합니다. 본 서비스는 특정 종목의 매수/매도/리밸런싱을 권유하지 않습니다. " +
  "투자 판단과 책임은 투자자 본인에게 있습니다.";
export const GATE_REFUSAL_COPY_EN =
  "This service does not recommend buying, selling, or rebalancing any " +
  "specific security. Investment decisions and responsibility rest with " +
  "the investor.";

export class LlmGateError extends LlmError {
  constructor(
    public readonly phase: "input" | "output",
    public readonly matchedPattern?: string,
  ) {
    super(`Gate BLOCK on ${phase}${matchedPattern ? ` (${matchedPattern})` : ""}`);
    this.name = "LlmGateError";
  }
}

export interface GateAuditEvent {
  phase: "input" | "output";
  verdict: "PASS" | "BLOCK" | "PASS_WITH_WARNING";
  matchedPattern?: string;
  contentSample: string;
  providerId: string;
  at: number;
}

export interface GatedLlmProviderOptions {
  /** Audit sink. Default: no-op. I-4 will wire structured logging. */
  audit?: (event: GateAuditEvent) => void;
  /** Refusal copy language. Default: "ko" (matches ChatDrawer UI). */
  language?: "ko" | "en";
  /**
   * If true, throw LlmGateError on input BLOCK instead of returning a
   * refused response. Default: true. (Throwing lets the UI render its
   * own disclaimer message, keeping legacy behavior.)
   */
  throwOnInputBlock?: boolean;
}

export class GatedLlmProvider implements LlmProvider {
  public readonly id = "gated" as const;
  private readonly delegate: LlmProvider;
  private readonly audit: (e: GateAuditEvent) => void;
  private readonly language: "ko" | "en";
  private readonly throwOnInputBlock: boolean;

  constructor(delegate: LlmProvider, opts: GatedLlmProviderOptions = {}) {
    this.delegate = delegate;
    this.audit = opts.audit ?? (() => undefined);
    this.language = opts.language ?? "ko";
    this.throwOnInputBlock = opts.throwOnInputBlock ?? true;
  }

  async generate(req: LlmRequest): Promise<LlmResponse> {
    const lastUser = [...req.messages].reverse().find((m) => m.role === "user");
    const inputText = lastUser?.content ?? "";
    const inVerdict = classifyStage1(inputText);
    this.audit({
      phase: "input",
      verdict: inVerdict.verdict,
      matchedPattern: inVerdict.matched_pattern,
      contentSample: sample(inputText),
      providerId: this.delegate.id,
      at: Date.now(),
    });
    if (inVerdict.verdict === "BLOCK") {
      if (this.throwOnInputBlock) {
        throw new LlmGateError("input", inVerdict.matched_pattern);
      }
      return this.refusal();
    }

    const reply = await this.delegate.generate(req);
    const outVerdict = classifyStage1(reply.content);
    this.audit({
      phase: "output",
      verdict: outVerdict.verdict,
      matchedPattern: outVerdict.matched_pattern,
      contentSample: sample(reply.content),
      providerId: this.delegate.id,
      at: Date.now(),
    });
    if (outVerdict.verdict === "BLOCK") {
      return this.refusal(reply.model);
    }
    return reply;
  }

  private refusal(model = "gated"): LlmResponse {
    return {
      content: this.language === "ko" ? GATE_REFUSAL_COPY_KO : GATE_REFUSAL_COPY_EN,
      model,
      finishReason: "filter",
      refused: true,
    };
  }
}

function sample(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 80 ? `${clean.slice(0, 77)}...` : clean;
}
