/**
 * FEAT-53 Dividend-Aristocrats screener.
 *
 * Tests: tests/portfolio/screeners/dividend-aristocrats.test.ts (written first).
 *
 * ADR-056 §808 criteria:
 *   dividendStreak >= 10 AND dividendGrowthRate > 0 AND payoutRatio < 0.60
 */
import {
  ScreenerInput,
  ScreenerOutput,
  ScreenerMatch,
  Stock,
  numeric,
} from "./types";

const ID = "FEAT-53";

export function screenDividendAristocrats(input: ScreenerInput): ScreenerOutput {
  const stocks = input.stocks ?? [];
  const matches: ScreenerMatch[] = [];

  for (const s of stocks) {
    const verdict = evaluate(s);
    if (verdict) matches.push({ stock: s, matchedCriteria: verdict });
  }

  return { screener_id: ID, matches, considered: stocks.length };
}

function evaluate(s: Stock): ScreenerMatch["matchedCriteria"] | null {
  if (!numeric(s.dividendStreak) || s.dividendStreak < 10) return null;
  if (!numeric(s.dividendGrowthRate) || s.dividendGrowthRate <= 0) return null;
  if (!numeric(s.payoutRatio) || s.payoutRatio >= 0.60) return null;

  return {
    screener_id: ID,
    criteria: {
      dividendStreak: `Dividend streak ${s.dividendStreak} years >= 10`,
      dividendGrowthRate: `Dividend CAGR ${(s.dividendGrowthRate * 100).toFixed(2)}% > 0`,
      payoutRatio: `Payout ratio ${(s.payoutRatio * 100).toFixed(1)}% < 60%`,
    },
  };
}
