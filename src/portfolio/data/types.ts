/**
 * Shared data types for the Portfolio data integration layer.
 *
 * Tests: tests/portfolio/data/types.test.ts (written first).
 *
 * ADR-056 §808: screeners are pure functions over `Stock[]`. This module
 * owns a superset `Stock` that includes provenance fields (listingDate,
 * currency) and bridges to `src/portfolio/screeners/types.ts` via
 * `toScreenerStock`. The bridge is structural, so the superset is
 * assignable to the screener type without copying.
 */
import type { Stock as ScreenerStock } from "../screeners/types";
import type { Money } from "../money/decimal";

export interface Stock {
  ticker: string;
  name?: string;
  sector?: string;
  per?: number;
  pbr?: number;
  roe?: number;
  dividendYield?: number;
  debtEquity?: number;
  marketCap?: number;
  priceChange52w?: number;
  volatility12m?: number;
  operatingCashFlow5y?: number;
  dividendStreak?: number;
  dividendGrowthRate?: number;
  payoutRatio?: number;
  esgRating?: string;
  financialHealthPercentile?: number;
  consensusUpsidePct?: number;
  consensusRevisionTrend?: "upward" | "flat" | "downward";
  quarterlyOperatingProfits?: number[];
  /** Provenance: listing date (ISO YYYY-MM-DD). */
  listingDate?: string;
  /** Currency code for monetary fields. */
  currency?: "KRW" | "USD";
}

/** Passthrough bridge to the screener Stock shape (structurally compatible). */
export function toScreenerStock(s: Stock): ScreenerStock {
  return s as ScreenerStock;
}

export interface Position {
  ticker: string;
  qty: number;
  avgCost: Money;
  broker: string;
}

export type Transaction =
  | { kind: "buy"; ticker: string; qty: number; price: Money; tradedAt: string }
  | { kind: "sell"; ticker: string; qty: number; price: Money; tradedAt: string }
  | { kind: "dividend"; ticker: string; amount: Money; tradedAt: string };

export interface Portfolio {
  positions: Position[];
  transactions: Transaction[];
  asOf: string;
}

export interface Disclosure {
  rcept_no: string;
  corp_code: string;
  corp_name: string;
  report_nm: string;
  filing_date: string;
  report_type: "quarterly" | "annual" | "semi" | "material" | "other";
}

export interface Price {
  ticker: string;
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  tier: "realtime" | "delayed-15m" | "eod";
}

/** Base class so callers can `instanceof ApiError` for generic handling. */
export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

export class DartApiError extends ApiError {
  constructor(public readonly code: string, message: string) {
    super(`DART [${code}]: ${message}`);
    this.name = "DartApiError";
  }
}

export class KrxApiError extends ApiError {
  constructor(message: string) {
    super(`KRX: ${message}`);
    this.name = "KrxApiError";
  }
}

export class BrokerAuthError extends ApiError {
  constructor(public readonly broker: string, message: string) {
    super(`${broker} auth: ${message}`);
    this.name = "BrokerAuthError";
  }
}

export class BrokerRateLimitError extends ApiError {
  constructor(
    public readonly broker: string,
    public readonly retryAfterMs: number,
  ) {
    super(`${broker} rate limit; retry in ${retryAfterMs}ms`);
    this.name = "BrokerRateLimitError";
  }
}

export class BrokerSessionExpiredError extends ApiError {
  constructor(public readonly broker: string) {
    super(`${broker} session expired`);
    this.name = "BrokerSessionExpiredError";
  }
}
