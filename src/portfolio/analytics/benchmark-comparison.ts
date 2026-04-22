/**
 * Benchmark comparison — Alpha, Tracking Error, Active Share, IR, Rolling returns.
 *
 * Tests: tests/portfolio/analytics/benchmark-comparison.test.ts (written first).
 *
 * Supported benchmark ids:
 *   - "KOSPI" | "KOSDAQ" (direct sources)
 *   - "custom:ID1=w1,ID2=w2,..." (weighted blend)
 *
 * Data source is pluggable (`BenchmarkDataSource`). I-4 wires the concrete
 * Koscom / KRX feed; unit tests use an in-memory mock.
 */
import {
  beta as betaFn,
  mean,
  stdev,
} from "./risk-metrics";
import type { BenchmarkResult, RollingReturns } from "./types";

// ---------- Data source ----------

export interface BenchmarkDataSource {
  getBenchmarkReturns(id: string): Promise<number[]>;
}

// ---------- Jensen's Alpha ----------

export interface JensenAlphaInput {
  portfolioReturns: number[];
  benchmarkReturns: number[];
  riskFreeRate: number;
}

export function jensenAlpha(input: JensenAlphaInput): number {
  const rp = mean(input.portfolioReturns);
  const rb = mean(input.benchmarkReturns);
  const b = betaFn({
    portfolioReturns: input.portfolioReturns,
    benchmarkReturns: input.benchmarkReturns,
  });
  return rp - (input.riskFreeRate + b * (rb - input.riskFreeRate));
}

// ---------- Tracking Error ----------

export interface TrackingErrorInput {
  portfolioReturns: number[];
  benchmarkReturns: number[];
}

export function trackingError(input: TrackingErrorInput): number {
  const n = Math.min(
    input.portfolioReturns.length,
    input.benchmarkReturns.length,
  );
  const active: number[] = [];
  for (let i = 0; i < n; i++) {
    active.push(input.portfolioReturns[i] - input.benchmarkReturns[i]);
  }
  return stdev(active);
}

// ---------- Active Share ----------

/**
 * Active Share = 0.5 * sum_i |w_port_i - w_bench_i|
 * Range: [0, 1]. 0 = identical to benchmark. 1 = zero overlap.
 */
export function activeShare(
  portfolioWeights: Record<string, number>,
  benchmarkWeights: Record<string, number>,
): number {
  const tickers = new Set([
    ...Object.keys(portfolioWeights),
    ...Object.keys(benchmarkWeights),
  ]);
  let diffSum = 0;
  for (const t of tickers) {
    const wp = portfolioWeights[t] ?? 0;
    const wb = benchmarkWeights[t] ?? 0;
    diffSum += Math.abs(wp - wb);
  }
  return diffSum / 2;
}

// ---------- Information Ratio ----------

export interface InformationRatioInput {
  portfolioReturns: number[];
  benchmarkReturns: number[];
}

export function informationRatio(input: InformationRatioInput): number {
  const te = trackingError(input);
  if (te === 0) return 0; // no active risk → guarded
  const n = Math.min(
    input.portfolioReturns.length,
    input.benchmarkReturns.length,
  );
  const active: number[] = [];
  for (let i = 0; i < n; i++) {
    active.push(input.portfolioReturns[i] - input.benchmarkReturns[i]);
  }
  return mean(active) / te;
}

// ---------- Rolling Returns ----------

export interface RollingReturnsInput {
  dailyReturns: number[];
  periodsPerYear?: number;
}

/**
 * Compounds the most-recent N trading days into a rolling return.
 * Default `periodsPerYear = 252`.
 * Returns null when data is shorter than the requested window.
 */
export function rollingReturns(input: RollingReturnsInput): RollingReturns {
  const ppy = input.periodsPerYear ?? 252;
  const r = input.dailyReturns;
  const compound = (slice: number[]): number => {
    let product = 1;
    for (const x of slice) product *= 1 + x;
    return product - 1;
  };
  const windowOrNull = (n: number): number | null => {
    if (r.length < n) return null;
    return compound(r.slice(r.length - n));
  };
  return {
    oneYear: windowOrNull(ppy),
    threeYear: windowOrNull(ppy * 3),
    fiveYear: windowOrNull(ppy * 5),
  };
}

// ---------- compareToBenchmark (top-level) ----------

export interface CompareToBenchmarkInput {
  portfolioReturns: number[];
  benchmarkId: string;
  source: BenchmarkDataSource;
  riskFreeRate: number;
  portfolioWeights: Record<string, number>;
  benchmarkWeights: Record<string, number>;
}

/** Parse "custom:KOSPI=0.7,KOSDAQ=0.3" into weight map. */
function parseCustomBlend(id: string): Record<string, number> | null {
  if (!id.startsWith("custom:")) return null;
  const body = id.slice("custom:".length);
  const out: Record<string, number> = {};
  for (const part of body.split(",")) {
    const [k, v] = part.split("=");
    if (!k || !v) continue;
    const n = parseFloat(v);
    if (Number.isFinite(n)) out[k.trim()] = n;
  }
  return out;
}

async function resolveBenchmarkReturns(
  id: string,
  source: BenchmarkDataSource,
): Promise<number[]> {
  const blend = parseCustomBlend(id);
  if (!blend) {
    return source.getBenchmarkReturns(id);
  }
  // Weighted blend: fetch each component and combine per-period.
  const components = await Promise.all(
    Object.keys(blend).map(async (k) => ({
      id: k,
      weight: blend[k],
      returns: await source.getBenchmarkReturns(k),
    })),
  );
  if (components.length === 0) return [];
  const len = Math.min(...components.map((c) => c.returns.length));
  const out: number[] = [];
  for (let i = 0; i < len; i++) {
    let v = 0;
    for (const c of components) v += c.weight * c.returns[i];
    out.push(v);
  }
  return out;
}

export async function compareToBenchmark(
  input: CompareToBenchmarkInput,
): Promise<BenchmarkResult> {
  const benchmarkReturns = await resolveBenchmarkReturns(
    input.benchmarkId,
    input.source,
  );
  const alpha = jensenAlpha({
    portfolioReturns: input.portfolioReturns,
    benchmarkReturns,
    riskFreeRate: input.riskFreeRate,
  });
  const b = betaFn({
    portfolioReturns: input.portfolioReturns,
    benchmarkReturns,
  });
  const te = trackingError({
    portfolioReturns: input.portfolioReturns,
    benchmarkReturns,
  });
  const as = activeShare(input.portfolioWeights, input.benchmarkWeights);
  const ir = informationRatio({
    portfolioReturns: input.portfolioReturns,
    benchmarkReturns,
  });
  return {
    benchmarkId: input.benchmarkId,
    benchmarkReturns,
    alpha,
    beta: b,
    trackingError: te,
    activeShare: as,
    informationRatio: ir,
  };
}
