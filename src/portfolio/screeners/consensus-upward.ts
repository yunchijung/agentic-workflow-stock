/**
 * FEAT-54 Consensus-Upward screener.
 *
 * Tests: tests/portfolio/screeners/consensus-upward.test.ts (written first).
 *
 * ADR-056 §808 criteria:
 *   consensusUpsidePct > 20 AND consensusRevisionTrend === "upward"
 *
 * Note: "upward trend over 3 months" is represented by the pre-computed
 * `consensusRevisionTrend` label. Deriving the trend from raw revision
 * history is the data-adapter's job (handoff §6).
 */
import {
  ScreenerInput,
  ScreenerOutput,
  ScreenerMatch,
  Stock,
  numeric,
} from "./types";

const ID = "FEAT-54";

export function screenConsensusUpward(input: ScreenerInput): ScreenerOutput {
  const stocks = input.stocks ?? [];
  const matches: ScreenerMatch[] = [];

  for (const s of stocks) {
    const verdict = evaluate(s);
    if (verdict) matches.push({ stock: s, matchedCriteria: verdict });
  }

  return { screener_id: ID, matches, considered: stocks.length };
}

function evaluate(s: Stock): ScreenerMatch["matchedCriteria"] | null {
  if (!numeric(s.consensusUpsidePct) || s.consensusUpsidePct <= 20) return null;
  if (s.consensusRevisionTrend !== "upward") return null;

  return {
    screener_id: ID,
    criteria: {
      consensusUpsidePct: `Consensus upside ${s.consensusUpsidePct.toFixed(1)}% > 20%`,
      consensusRevisionTrend: `3-month revision trend: upward`,
    },
  };
}
