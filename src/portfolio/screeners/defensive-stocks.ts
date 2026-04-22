/**
 * FEAT-51 Defensive-Stocks screener.
 *
 * Tests: tests/portfolio/screeners/defensive-stocks.test.ts (written first).
 *
 * ADR-056 §808 criteria:
 *   volatility12m < cohort.p20 AND dividendYield > 3 AND
 *   dividendStreak >= 10 AND sector in DEFENSIVE_SECTORS
 *
 * Cohort p20 may be supplied by the caller; when absent it is computed
 * deterministically from the input list (nearest-rank percentile).
 */
import {
  DEFENSIVE_SECTORS,
  ScreenerInput,
  ScreenerOutput,
  ScreenerMatch,
  Stock,
  numeric,
} from "./types";

const ID = "FEAT-51";

export function screenDefensiveStocks(input: ScreenerInput): ScreenerOutput {
  const stocks = input.stocks ?? [];
  const p20 = input.cohort?.volatility12mP20 ?? computeP20(stocks);
  const matches: ScreenerMatch[] = [];

  for (const s of stocks) {
    const verdict = evaluate(s, p20);
    if (verdict) matches.push({ stock: s, matchedCriteria: verdict });
  }

  return { screener_id: ID, matches, considered: stocks.length };
}

function computeP20(stocks: Stock[]): number | undefined {
  const vols = stocks
    .map((s) => s.volatility12m)
    .filter(numeric)
    .sort((a, b) => a - b);
  if (vols.length === 0) return undefined;
  // Nearest-rank percentile: index = ceil(0.20 * N) - 1, clamped to [0, N-1].
  const idx = Math.min(vols.length - 1, Math.max(0, Math.ceil(0.20 * vols.length) - 1));
  return vols[idx];
}

function evaluate(
  s: Stock,
  p20: number | undefined,
): ScreenerMatch["matchedCriteria"] | null {
  if (!numeric(p20)) return null;
  if (!numeric(s.volatility12m) || s.volatility12m >= p20) return null;
  if (!numeric(s.dividendYield) || s.dividendYield <= 3) return null;
  if (!numeric(s.dividendStreak) || s.dividendStreak < 10) return null;
  if (!s.sector || !DEFENSIVE_SECTORS.includes(s.sector)) return null;

  return {
    screener_id: ID,
    criteria: {
      volatility12m: `Vol ${(s.volatility12m * 100).toFixed(2)}% < cohort p20 ${(p20 * 100).toFixed(2)}%`,
      dividendYield: `Dividend yield ${s.dividendYield.toFixed(2)}% > 3%`,
      dividendStreak: `Dividend streak ${s.dividendStreak} years >= 10`,
      sector: `Sector "${s.sector}" is defensive`,
    },
  };
}
