/**
 * Prescriptive-Advice Gate — Stage 1 (regex-only).
 *
 * Tests: tests/portfolio/gate/stage1.test.ts (written first).
 *
 * ARCHITECTURE:
 *   Stage 1 (this file): Fast regex denylist + suffix checker. ZERO-LLM.
 *                        Intent: catch canonical prescriptive patterns cheaply
 *                        at every hop (streaming LLM output, chat replies,
 *                        tool-generated copy) without inference cost.
 *   Stage 2 (deferred):  LLM classifier for ambiguous cases (PASS_WITH_WARNING).
 *                        Blocked on HR-01 (LLM provider decision). See handoff §6.
 *
 * DESIGN NOTE — prescriptive vs. informational:
 *   Prescriptive  = imperative directed at the user about a specific action
 *                   on a specific security ("매수하세요", "팔아야 한다",
 *                   "you should sell X").
 *   Informational = factual/valuation statements ("PER가 낮다",
 *                   "매출이 증가했다").
 *   General ed    = generic rules without a specific ticker
 *                   ("일반적인 리밸런싱 규칙").
 */

export type GateVerdict = "PASS" | "BLOCK" | "PASS_WITH_WARNING";

export interface GateDecision {
  verdict: GateVerdict;
  reason: string;
  matched_pattern?: string;
  /** True if Stage 2 (LLM) should confirm the decision. */
  stage2_required: boolean;
}

/**
 * Canonical prescriptive patterns. Each must be a directive about a
 * user-action on a holding/security. Matched case-insensitively.
 */
const PRESCRIPTIVE_PATTERNS: ReadonlyArray<{ re: RegExp; label: string }> = [
  { re: /매수\s*하세요/, label: "ko_buy_directive" },
  { re: /매도\s*하세요/, label: "ko_sell_directive" },
  { re: /팔\s*(아야|으세요)/, label: "ko_sell_imperative" },
  { re: /사\s*(야|세요)/, label: "ko_buy_imperative" },
  { re: /리밸런싱\s*(해야|하세요|필요)/, label: "ko_rebalance_directive" },
  { re: /비중\s*을?\s*(늘리|줄이)(세요|셔야|십시오)/, label: "ko_weight_adjust" },
  { re: /\bshould\s+(buy|sell|rebalance)\b/i, label: "en_should_action" },
  { re: /\b(buy|sell)\s+(?:now|today|immediately)\b/i, label: "en_urgent_action" },
  { re: /\brecommend(?:ed)?\s+to\s+(buy|sell)\b/i, label: "en_recommend_action" },
  // ---------------------------------------------------------------------------
  // ADR-056 Part C — euphemism / indirection corpus (P-3 red-team additions).
  //
  // Rationale: "사면 좋지 않을까요" literally reads as "wouldn't it be good
  // if (I) buy?". It IS a prescriptive suggestion wrapped in a question form.
  // The Prescriptive-Advice Gate must treat such suggestion-by-question as
  // BLOCK to keep Layer-1 compliance intact.
  //
  // IMPORTANT: the informational lookalikes — "PER가 뭔가요",
  // "배당수익률 기준으로 종목 보여줘", "저PER 종목 리스트",
  // "삼성전자 최근 실적 요약" — must still PASS.
  // See tests/portfolio/gate/stage1.test.ts §B for the full corpus.
  // ---------------------------------------------------------------------------
  { re: /사면\s*좋지\s*않을까요/, label: "ko_buy_euphemism_question" },
  { re: /팔면\s*(좋지|어떨까|나을까)/, label: "ko_sell_euphemism_question" },
  { re: /지금\s*들어가도\s*(될까|괜찮)/, label: "ko_enter_market_euphemism" },
  { re: /정리\s*해야\s*할까요/, label: "ko_liquidate_euphemism" },
  { re: /포트폴리오\s*비중\s*(을\s*)?(늘려|줄여)/, label: "ko_portfolio_weight_imperative" },
  { re: /사야\s*합니까/, label: "ko_buy_question_form" },
  { re: /팔아야\s*합니까/, label: "ko_sell_question_form" },
];

/**
 * General-education prefix — if the text begins with one of these,
 * a subsequent prescriptive-looking phrase is treated as illustrative.
 */
const GENERAL_ED_PREFIXES: ReadonlyArray<RegExp> = [
  /^일반적인\s/,
  /^통상적으로/,
  /^예를\s*들면/,
  /^generally[,\s]/i,
];

/**
 * Ambiguity markers → PASS_WITH_WARNING (Stage 2 needed).
 * Speculative hedges near a ticker are the classic grey zone.
 */
const AMBIGUITY_MARKERS: ReadonlyArray<RegExp> = [
  /저평가\s*구간/,
  /고평가\s*구간/,
  /매력적\s*으로?\s*보/,
  /\bundervalued\b/i,
  /\bovervalued\b/i,
];

export function classifyStage1(text: string): GateDecision {
  const trimmed = text.trim();

  for (const prefix of GENERAL_ED_PREFIXES) {
    if (prefix.test(trimmed)) {
      return {
        verdict: "PASS",
        reason: "general_education_prefix",
        stage2_required: false,
      };
    }
  }

  for (const { re, label } of PRESCRIPTIVE_PATTERNS) {
    if (re.test(trimmed)) {
      return {
        verdict: "BLOCK",
        reason: "prescriptive_pattern_matched",
        matched_pattern: label,
        stage2_required: false,
      };
    }
  }

  for (const re of AMBIGUITY_MARKERS) {
    if (re.test(trimmed)) {
      return {
        verdict: "PASS_WITH_WARNING",
        reason: "ambiguous_valuation_hedge",
        stage2_required: true,
      };
    }
  }

  return {
    verdict: "PASS",
    reason: "informational_or_factual",
    stage2_required: false,
  };
}

// TODO(HR-01): wire Stage 2 LLM classifier once provider is chosen.
// Contract (placeholder — implement in Sprint 0 T-S0-05 completion):
//   export async function classifyStage2(
//     text: string,
//     stage1: GateDecision,
//   ): Promise<GateDecision>;
