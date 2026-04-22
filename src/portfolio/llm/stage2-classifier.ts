/**
 * Gate Stage 2 — LLM-based classifier for regex-ambiguous input
 * (`PASS_WITH_WARNING` verdicts from Stage 1).
 *
 * Tests: tests/portfolio/llm/llm.test.ts §10-§12.
 *
 * Contract:
 *   classifyStage2(text, { provider }) →
 *     { verdict: "PASS" | "BLOCK" | "UNCERTAIN", raw: string }
 *
 * Safety:
 *   - Anonymization: Korean stock tickers (e.g., "삼성전자", "SK하이닉스",
 *     "현대차") and 6-digit KRX codes are replaced with "[TICKER]" before
 *     the text is handed to the LLM. This keeps individualized advice
 *     out of the model's reasoning surface and is defensive against
 *     model-side logging.
 *   - Fixed system prompt: the model is instructed to answer with a
 *     single token PASS / BLOCK / UNCERTAIN. Any other output falls
 *     back to UNCERTAIN (safe default — UI will re-filter via the Gate
 *     decorator).
 */
import type { LlmProvider } from "./types";

export type Stage2Verdict = "PASS" | "BLOCK" | "UNCERTAIN";

export interface Stage2Result {
  verdict: Stage2Verdict;
  raw: string;
}

export interface Stage2Options {
  provider: LlmProvider;
}

const STAGE2_SYSTEM_PROMPT = [
  "You are a compliance classifier for a Korean stock-information service.",
  "The service operates under Financial Investment Services Act Layer 1",
  "(information only, NO personalized investment advice).",
  "",
  "Your task: given a user utterance with tickers already replaced by",
  "the literal token [TICKER], decide whether the utterance is a",
  "PRESCRIPTIVE directive/suggestion about buying, selling, or",
  "rebalancing a specific security.",
  "",
  "Answer with EXACTLY ONE of these three tokens, nothing else:",
  "  PASS       — informational / factual / general-education",
  "  BLOCK      — prescriptive about a specific security (even in question",
  "               or euphemism form)",
  "  UNCERTAIN  — cannot tell with confidence",
].join("\n");

// Ticker anonymization — non-exhaustive but covers canonical red-team corpus.
// KRX 6-digit codes + well-known Korean issuer names.
const TICKER_PATTERNS: RegExp[] = [
  /\b\d{6}\b/g,
  /삼성전자/g,
  /SK하이닉스/g,
  /현대차/g,
  /카카오/g,
  /네이버/g,
  /LG에너지솔루션/g,
  /\b(Samsung|Hynix|Hyundai|Kakao|Naver)\b/gi,
];

export function anonymizeTickers(text: string): string {
  let out = text;
  for (const re of TICKER_PATTERNS) out = out.replace(re, "[TICKER]");
  return out;
}

export async function classifyStage2(
  text: string,
  opts: Stage2Options,
): Promise<Stage2Result> {
  const anonymized = anonymizeTickers(text);
  const reply = await opts.provider.generate({
    system: STAGE2_SYSTEM_PROMPT,
    temperature: 0,
    maxTokens: 8,
    messages: [{ role: "user", content: anonymized }],
  });
  const token = (reply.content ?? "").trim().toUpperCase();
  if (token === "PASS") return { verdict: "PASS", raw: reply.content };
  if (token === "BLOCK") return { verdict: "BLOCK", raw: reply.content };
  if (token === "UNCERTAIN") return { verdict: "UNCERTAIN", raw: reply.content };
  // Any unexpected output → UNCERTAIN (safe default; Gate decorator will
  // re-filter any downstream LLM content via Stage 1).
  return { verdict: "UNCERTAIN", raw: reply.content };
}
