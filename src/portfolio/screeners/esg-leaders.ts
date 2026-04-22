/**
 * FEAT-55 ESG-Leaders screener.
 *
 * Tests: tests/portfolio/screeners/esg-leaders.test.ts (written first).
 *
 * ADR-056 §808 criteria:
 *   esgRating in {"A", "A+"} AND financialHealthPercentile > 70
 *
 * The financial-health gate prevents "greenwashed distress" — a firm with
 * a top ESG letter but a deteriorating balance sheet does not qualify.
 */
import {
  ScreenerInput,
  ScreenerOutput,
  ScreenerMatch,
  Stock,
  numeric,
} from "./types";

const ID = "FEAT-55";
const ELIGIBLE_RATINGS = new Set(["A", "A+"]);

export function screenEsgLeaders(input: ScreenerInput): ScreenerOutput {
  const stocks = input.stocks ?? [];
  const matches: ScreenerMatch[] = [];

  for (const s of stocks) {
    const verdict = evaluate(s);
    if (verdict) matches.push({ stock: s, matchedCriteria: verdict });
  }

  return { screener_id: ID, matches, considered: stocks.length };
}

function evaluate(s: Stock): ScreenerMatch["matchedCriteria"] | null {
  if (!s.esgRating || !ELIGIBLE_RATINGS.has(s.esgRating)) return null;
  if (
    !numeric(s.financialHealthPercentile) ||
    s.financialHealthPercentile <= 70
  ) {
    return null;
  }

  return {
    screener_id: ID,
    criteria: {
      esgRating: `ESG rating "${s.esgRating}" in {A, A+}`,
      financialHealthPercentile: `Financial health percentile ${s.financialHealthPercentile} > 70`,
    },
  };
}
