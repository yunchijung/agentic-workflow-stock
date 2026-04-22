/**
 * Analytics shared types — I-3 Analytics & Reporting Engine.
 *
 * Tests: tests/portfolio/analytics/*.test.ts (written first).
 *
 * Design:
 *   - Pure, deterministic computation. No I/O.
 *   - All monetary values use Money VO (ESLint `no-raw-money-math` enforces).
 *   - Return structures are JSON-serializable so reports can be persisted
 *     or streamed to ChatDrawer without additional adapter code.
 *
 * ADR-056 posture:
 *   Analytics are INFORMATION — report bodies MUST NOT contain prescriptive
 *   verbs (매수/매도/buy/sell/추천). The report-generator tests enforce this
 *   with a substring assertion.
 */
import type { Money } from "../money/decimal";

/** A period return as a decimal fraction (0.1 = +10%, -0.05 = -5%). */
export type PeriodReturn = number;

/** Cash flow for IRR/MWR solving. `amountMajor` = signed real number; sign convention: outflow negative, inflow positive. */
export interface Cashflow {
  amountMajor: number;
  daysFromStart: number;
}

/** Structured performance metrics over a single period. */
export interface PerformanceMetrics {
  twr: number; // time-weighted return
  mwr: number; // money-weighted return (IRR)
  roi: number; // (realized + unrealized) / cost
  realized: Money;
  unrealized: Money;
}

/** Max drawdown result including peak/trough indices and duration in periods. */
export interface DrawdownResult {
  mdd: number;
  peakIndex: number;
  troughIndex: number;
  durationPeriods: number;
}

/** Benchmark comparison result — information-only, no advice. */
export interface BenchmarkResult {
  benchmarkId: string;
  benchmarkReturns: number[];
  alpha: number;
  beta: number;
  trackingError: number;
  activeShare: number;
  informationRatio: number;
}

/** Rolling return windows. Null when insufficient data. */
export interface RollingReturns {
  oneYear: number | null;
  threeYear: number | null;
  fiveYear: number | null;
}

/** One section of a Report — title + key/value pairs. */
export interface ReportSection {
  title: string;
  rows: { label: string; value: string }[];
}

export type ReportKind = "weekly" | "monthly" | "tax";

export interface Report {
  kind: ReportKind;
  periodStart: string;
  periodEnd: string;
  asOf: string;
  sections: ReportSection[];
  disclaimer: string;
}

export interface TaxSummary extends Report {
  kind: "tax";
  fiscalYear: number;
  dividendIncomeTotal: Money;
  capitalGainsRealized: Money;
}

export class EmptyPortfolioError extends Error {
  constructor() {
    super("Portfolio has no positions and no transactions (strict mode).");
    this.name = "EmptyPortfolioError";
  }
}

export class AnalyticsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AnalyticsError";
  }
}
