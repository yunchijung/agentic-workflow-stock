/**
 * Risk metrics — Sharpe, Sortino, Max Drawdown, Volatility, Beta, Treynor.
 *
 * Tests: tests/portfolio/analytics/risk-metrics.test.ts (written first).
 *
 * Conventions:
 *   - All inputs are period returns as decimal fractions (e.g. 0.01 = 1%).
 *   - `periodsPerYear` annualizes. Common values: 252 (daily), 52 (weekly),
 *     12 (monthly), 4 (quarterly), 1 (annual).
 *   - Div-by-zero guards return 0 (not NaN / Infinity). Tests enforce this.
 *
 * Risk-free rate note:
 *   Default value `DEFAULT_RISK_FREE_RATE_KR = 0.035` is a reference figure
 *   based on 한국 국채 3년 yields c. 2024-2025 (~3.3–3.7% range). Treat as a
 *   sensible default, not a canonical value. Consumers should pass a freshly
 *   sourced rate in production contexts.
 */
import type { DrawdownResult } from "./types";

export const DEFAULT_RISK_FREE_RATE_KR = 0.035;

// ---------- stats helpers ----------

function mean(xs: number[]): number {
  if (xs.length === 0) return 0;
  let s = 0;
  for (const x of xs) s += x;
  return s / xs.length;
}

function variance(xs: number[], sampleAdjust = true): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  let sq = 0;
  for (const x of xs) sq += (x - m) * (x - m);
  const denom = sampleAdjust ? xs.length - 1 : xs.length;
  return sq / denom;
}

function stdev(xs: number[], sampleAdjust = true): number {
  return Math.sqrt(variance(xs, sampleAdjust));
}

function covariance(xs: number[], ys: number[]): number {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return 0;
  const mx = mean(xs.slice(0, n));
  const my = mean(ys.slice(0, n));
  let s = 0;
  for (let i = 0; i < n; i++) s += (xs[i] - mx) * (ys[i] - my);
  return s / (n - 1);
}

// ---------- Sharpe ----------

export interface SharpeInput {
  periodReturns: number[];
  riskFreeRate: number;
  periodsPerYear: number;
}

export function sharpeRatio(input: SharpeInput): number {
  const sd = stdev(input.periodReturns);
  if (sd === 0) return 0; // no variation → undefined → 0 per convention
  const annualizedReturn = mean(input.periodReturns) * input.periodsPerYear;
  const annualizedStdev = sd * Math.sqrt(input.periodsPerYear);
  if (annualizedStdev === 0) return 0;
  return (annualizedReturn - input.riskFreeRate) / annualizedStdev;
}

// ---------- Sortino ----------

export interface SortinoInput {
  periodReturns: number[];
  riskFreeRate: number;
  periodsPerYear: number;
}

export function sortinoRatio(input: SortinoInput): number {
  const rfPerPeriod = input.riskFreeRate / input.periodsPerYear;
  const downside = input.periodReturns.filter((r) => r < rfPerPeriod);
  if (downside.length === 0) return 0; // no downside observations
  // Downside deviation: sqrt(mean of squared shortfalls vs rf)
  let sq = 0;
  for (const r of downside) {
    const shortfall = r - rfPerPeriod;
    sq += shortfall * shortfall;
  }
  const downsideDev = Math.sqrt(sq / downside.length);
  if (downsideDev === 0) return 0;
  const annualizedReturn = mean(input.periodReturns) * input.periodsPerYear;
  const annualizedDownside = downsideDev * Math.sqrt(input.periodsPerYear);
  return (annualizedReturn - input.riskFreeRate) / annualizedDownside;
}

// ---------- Max Drawdown ----------

export interface MddInput {
  equityCurve: number[];
}

export function maxDrawdown(input: MddInput): DrawdownResult {
  const eq = input.equityCurve;
  if (eq.length === 0) {
    return { mdd: 0, peakIndex: 0, troughIndex: 0, durationPeriods: 0 };
  }
  let peakIdx = 0;
  let peakVal = eq[0];
  let mdd = 0;
  let mddPeak = 0;
  let mddTrough = 0;
  for (let i = 0; i < eq.length; i++) {
    if (eq[i] > peakVal) {
      peakVal = eq[i];
      peakIdx = i;
    } else {
      const dd = peakVal === 0 ? 0 : (eq[i] - peakVal) / peakVal;
      if (dd < mdd) {
        mdd = dd;
        mddPeak = peakIdx;
        mddTrough = i;
      }
    }
  }
  return {
    mdd,
    peakIndex: mddPeak,
    troughIndex: mddTrough,
    durationPeriods: mddTrough - mddPeak,
  };
}

// ---------- Annualized Volatility ----------

export interface VolatilityInput {
  periodReturns: number[];
  periodsPerYear: number;
}

export function annualizedVolatility(input: VolatilityInput): number {
  return stdev(input.periodReturns) * Math.sqrt(input.periodsPerYear);
}

// ---------- Beta ----------

export interface BetaInput {
  portfolioReturns: number[];
  benchmarkReturns: number[];
}

export function beta(input: BetaInput): number {
  const vb = variance(input.benchmarkReturns);
  if (vb === 0) return 0;
  const cov = covariance(input.portfolioReturns, input.benchmarkReturns);
  return cov / vb;
}

// ---------- Treynor ----------

export interface TreynorInput {
  periodReturns: number[];
  benchmarkReturns: number[];
  riskFreeRate: number;
}

export function treynorRatio(input: TreynorInput): number {
  const b = beta({
    portfolioReturns: input.periodReturns,
    benchmarkReturns: input.benchmarkReturns,
  });
  if (b === 0) return 0; // guarded — div-by-zero protection
  const meanReturn = mean(input.periodReturns);
  return (meanReturn - input.riskFreeRate) / b;
}

// Exported helpers (also useful elsewhere)
export { mean, variance, stdev, covariance };
