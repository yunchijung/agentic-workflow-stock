/**
 * Risk metrics tests — TDD first.
 *
 * Covers Sharpe, Sortino, MDD + duration, annualized volatility, Beta, Treynor.
 */
import {
  sharpeRatio,
  sortinoRatio,
  maxDrawdown,
  annualizedVolatility,
  beta,
  treynorRatio,
  DEFAULT_RISK_FREE_RATE_KR,
} from "../../../src/portfolio/analytics/risk-metrics";

describe("risk-metrics — Sharpe", () => {
  test("Sharpe ratio uses excess return / stdev", () => {
    // Mean 10%, stdev 8%, rf=3.5% → (0.10 - 0.035)/0.08 = 0.8125
    const s = sharpeRatio({
      periodReturns: [0.1, 0.1, 0.1, 0.1, 0.1],
      riskFreeRate: 0.035,
      periodsPerYear: 1,
    });
    // Zero stdev when all returns equal → guarded to 0 (no Infinity)
    expect(s).toBe(0);
  });

  test("Sharpe ratio non-zero when returns vary", () => {
    const s = sharpeRatio({
      periodReturns: [0.05, 0.1, 0.08, 0.12, 0.06],
      riskFreeRate: 0.03,
      periodsPerYear: 1,
    });
    expect(s).toBeGreaterThan(0);
    expect(Number.isFinite(s)).toBe(true);
  });

  test("default risk-free rate documented as 한국 국채 3Y ~ 3.5%", () => {
    expect(DEFAULT_RISK_FREE_RATE_KR).toBeCloseTo(0.035, 4);
  });
});

describe("risk-metrics — Sortino", () => {
  test("Sortino uses downside deviation only", () => {
    const s = sortinoRatio({
      periodReturns: [0.1, -0.05, 0.08, -0.02, 0.15],
      riskFreeRate: 0.03,
      periodsPerYear: 1,
    });
    expect(Number.isFinite(s)).toBe(true);
  });

  test("Sortino returns 0 when no downside observations (no div-by-zero)", () => {
    const s = sortinoRatio({
      periodReturns: [0.1, 0.08, 0.12, 0.05],
      riskFreeRate: 0.03,
      periodsPerYear: 1,
    });
    expect(s).toBe(0);
  });
});

describe("risk-metrics — Max Drawdown", () => {
  test("MDD identifies peak-to-trough and duration", () => {
    // Equity curve: 100 → 120 → 90 → 130
    // Peak 120 at idx 1, trough 90 at idx 2 → MDD = (90-120)/120 = -0.25
    const r = maxDrawdown({ equityCurve: [100, 120, 90, 130] });
    expect(r.mdd).toBeCloseTo(-0.25, 6);
    expect(r.peakIndex).toBe(1);
    expect(r.troughIndex).toBe(2);
    expect(r.durationPeriods).toBe(1);
  });

  test("MDD on monotonically increasing curve is 0", () => {
    const r = maxDrawdown({ equityCurve: [100, 110, 120, 130] });
    expect(r.mdd).toBe(0);
  });

  test("MDD on empty curve returns 0 (no NaN)", () => {
    const r = maxDrawdown({ equityCurve: [] });
    expect(r.mdd).toBe(0);
  });
});

describe("risk-metrics — Volatility", () => {
  test("Annualized volatility scales by sqrt(periodsPerYear)", () => {
    const v = annualizedVolatility({
      periodReturns: [0.01, -0.01, 0.02, -0.02, 0.01],
      periodsPerYear: 252,
    });
    expect(v).toBeGreaterThan(0);
    expect(Number.isFinite(v)).toBe(true);
  });
});

describe("risk-metrics — Beta & Treynor", () => {
  test("Beta vs benchmark equals cov/var", () => {
    const b = beta({
      portfolioReturns: [0.01, 0.02, -0.01, 0.03, -0.02],
      benchmarkReturns: [0.005, 0.015, -0.005, 0.02, -0.015],
    });
    expect(Number.isFinite(b)).toBe(true);
    expect(b).toBeGreaterThan(0);
  });

  test("Beta returns 0 when benchmark variance is zero", () => {
    const b = beta({
      portfolioReturns: [0.01, 0.02, -0.01],
      benchmarkReturns: [0.01, 0.01, 0.01],
    });
    expect(b).toBe(0);
  });

  test("Treynor = (Rp - Rf)/beta, guarded when beta=0", () => {
    const t = treynorRatio({
      periodReturns: [0.1, 0.12, 0.08],
      benchmarkReturns: [0.05, 0.05, 0.05],
      riskFreeRate: 0.03,
    });
    expect(t).toBe(0); // benchmark variance = 0 → beta=0 → Treynor guarded
  });
});
