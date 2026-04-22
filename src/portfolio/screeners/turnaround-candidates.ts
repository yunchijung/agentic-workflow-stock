/**
 * FEAT-52 Turnaround-Candidates screener.
 *
 * Tests: tests/portfolio/screeners/turnaround-candidates.test.ts (written first).
 *
 * ADR-056 §808 criteria:
 *   -0.50 < priceChange52w < -0.20  (strict, exclusive)
 *   AND last 4 quarterly operating profits all > 0
 *   AND debtEquity < 1.0
 *   AND roe > cohort.sectorMedianRoe[stock.sector]
 *
 * If sector median is missing, the stock is disqualified (we refuse to
 * make up a benchmark). Layer-1 legal posture: every pass must cite a
 * verifiable peer-relative comparison.
 */
import {
  ScreenerInput,
  ScreenerOutput,
  ScreenerMatch,
  Stock,
  numeric,
} from "./types";

const ID = "FEAT-52";

export function screenTurnaroundCandidates(input: ScreenerInput): ScreenerOutput {
  const stocks = input.stocks ?? [];
  const medians = input.cohort?.sectorMedianRoe ?? {};
  const matches: ScreenerMatch[] = [];

  for (const s of stocks) {
    const verdict = evaluate(s, medians);
    if (verdict) matches.push({ stock: s, matchedCriteria: verdict });
  }

  return { screener_id: ID, matches, considered: stocks.length };
}

function evaluate(
  s: Stock,
  medians: Record<string, number>,
): ScreenerMatch["matchedCriteria"] | null {
  if (!numeric(s.priceChange52w)) return null;
  if (!(s.priceChange52w > -0.50 && s.priceChange52w < -0.20)) return null;

  const qs = Array.isArray(s.quarterlyOperatingProfits)
    ? s.quarterlyOperatingProfits.slice(-4)
    : [];
  if (qs.length < 4 || !qs.every((q) => numeric(q) && q > 0)) return null;

  if (!numeric(s.debtEquity) || s.debtEquity >= 1.0) return null;

  if (!s.sector || !numeric(medians[s.sector])) return null;
  const median = medians[s.sector];
  if (!numeric(s.roe) || s.roe <= median) return null;

  return {
    screener_id: ID,
    criteria: {
      priceChange52w: `52w change ${(s.priceChange52w * 100).toFixed(1)}% within (-50%, -20%)`,
      quarterlyOperatingProfits: `4 consecutive positive quarters: [${qs.join(", ")}]`,
      debtEquity: `Debt/Equity ${s.debtEquity.toFixed(2)} < 1.00`,
      roe: `ROE ${s.roe.toFixed(2)}% > ${s.sector} sector median ${median.toFixed(2)}%`,
    },
  };
}
