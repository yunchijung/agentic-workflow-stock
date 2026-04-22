/**
 * FEAT-50 Value-Candidates screener.
 *
 * Tests: tests/portfolio/screeners/value-candidates.test.ts (written first).
 *
 * ADR-056 §808 criteria:
 *   pbr < 1.5 AND roe > 10 AND operatingCashFlow5y > 0 AND debtEquity < 1.0
 *
 * Layer-1 posture: purely objective, deterministic filter. No LLM, no I/O.
 * The returned explanation exposes each criterion that the stock satisfied,
 * satisfying the non-advisory legal requirement.
 */
import {
  ScreenerInput,
  ScreenerOutput,
  ScreenerMatch,
  Stock,
  numeric,
} from "./types";

const ID = "FEAT-50";

export function screenValueCandidates(input: ScreenerInput): ScreenerOutput {
  const stocks = input.stocks ?? [];
  const matches: ScreenerMatch[] = [];

  for (const s of stocks) {
    const verdict = evaluate(s);
    if (verdict) matches.push({ stock: s, matchedCriteria: verdict });
  }

  return { screener_id: ID, matches, considered: stocks.length };
}

function evaluate(s: Stock): ScreenerMatch["matchedCriteria"] | null {
  if (!numeric(s.pbr) || s.pbr >= 1.5) return null;
  if (!numeric(s.roe) || s.roe <= 10) return null;
  if (!numeric(s.operatingCashFlow5y) || s.operatingCashFlow5y <= 0) return null;
  if (!numeric(s.debtEquity) || s.debtEquity >= 1.0) return null;

  return {
    screener_id: ID,
    criteria: {
      pbr: `PBR ${s.pbr.toFixed(2)} < 1.50`,
      roe: `ROE ${s.roe.toFixed(2)}% > 10%`,
      operatingCashFlow5y: `5-yr operating cash flow ${s.operatingCashFlow5y} > 0`,
      debtEquity: `Debt/Equity ${s.debtEquity.toFixed(2)} < 1.00`,
    },
  };
}
