/**
 * Screener shared types — ADR-056 §808 (Layer-1 information product).
 *
 * Design contract (see handoff §2):
 *   - Screeners are PURE functions: (input, stocks) => output.
 *     No I/O, no LLM, no network, no clock reads inside the screener.
 *   - Inputs may supply cohort statistics (percentiles, sector medians).
 *     Computing them from `stocks` is allowed but must be deterministic.
 *   - Output is a filtered subset of the input list plus an `explanation`
 *     object describing WHY each matched stock passed the filter.
 *   - Explanations are required for Layer-1 legal posture: users must be
 *     able to see objective criteria, not a black-box recommendation.
 */

/** Defensive sector set used by FEAT-51. Explicit per ADR-056 §808. */
export const DEFENSIVE_SECTORS: readonly string[] = [
  "utilities",
  "consumer_staples",
  "healthcare",
  "telecom",
] as const;

/** Canonical stock shape consumed by all screeners. */
export interface Stock {
  ticker: string;
  name?: string;
  sector?: string;
  /** Price-to-Earnings. */
  per?: number;
  /** Price-to-Book. */
  pbr?: number;
  /** Return on Equity (%). */
  roe?: number;
  /** Dividend yield (%). */
  dividendYield?: number;
  /** Debt-to-Equity ratio (unitless, e.g. 0.45). */
  debtEquity?: number;
  /** Market capitalization in base currency (KRW). */
  marketCap?: number;
  /** 52-week price change as a fraction, e.g. -0.30 = down 30%. */
  priceChange52w?: number;
  /** Trailing-12-month volatility (annualized, fraction). */
  volatility12m?: number;
  /** Sum of operating cash flow across the last 5 fiscal years. */
  operatingCashFlow5y?: number;
  /** Consecutive years of uninterrupted dividend payment. */
  dividendStreak?: number;
  /** 5-year CAGR of dividend per share (fraction). */
  dividendGrowthRate?: number;
  /** Dividends / net income (fraction). */
  payoutRatio?: number;
  /** ESG letter rating (e.g. "A+", "A", "B+"). */
  esgRating?: string;
  /**
   * Financial-health percentile within cohort (0..100). FEAT-55 uses this
   * to ensure ESG leaders are not financial distress candidates.
   */
  financialHealthPercentile?: number;
  /** Consensus 12m-forward upside as a percentage, e.g. 25.5 = +25.5%. */
  consensusUpsidePct?: number;
  /** Direction of the last 3 months of consensus target-price revisions. */
  consensusRevisionTrend?: "upward" | "flat" | "downward";
  /** Array of quarterly operating profits, oldest first. FEAT-52 uses last 4. */
  quarterlyOperatingProfits?: number[];
}

/** Optional cohort-level stats supplied by the caller (e.g. data adapter). */
export interface CohortStats {
  /** 20th-percentile volatility12m across the universe (for FEAT-51). */
  volatility12mP20?: number;
  /** Sector -> median ROE (for FEAT-52). */
  sectorMedianRoe?: Record<string, number>;
}

export interface ScreenerInput {
  stocks: Stock[];
  cohort?: CohortStats;
}

/**
 * Per-stock explanation of which criteria passed. Keys are short criterion
 * labels; values are human-readable strings. This object is the legal core
 * of the Layer-1 posture: it proves the filter applied objective rules.
 */
export interface ScreenerExplanation {
  /** Criterion label → human-readable evidence string. */
  criteria: Record<string, string>;
  /** Stable screener id (e.g. "FEAT-50"). */
  screener_id: string;
}

export interface ScreenerMatch {
  stock: Stock;
  matchedCriteria: ScreenerExplanation;
}

export interface ScreenerOutput {
  screener_id: string;
  matches: ScreenerMatch[];
  /** Number of input stocks considered (for auditability). */
  considered: number;
}

/** Helper: assert a field is present and numeric (otherwise disqualifies). */
export function numeric(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}
