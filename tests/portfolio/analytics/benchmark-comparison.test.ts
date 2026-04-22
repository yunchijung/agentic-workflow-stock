/**
 * Benchmark comparison tests — TDD first.
 *
 * KOSPI/KOSDAQ/custom blend + Alpha, Tracking Error, Active Share,
 * Information Ratio, rolling 1Y/3Y/5Y returns.
 */
import {
  compareToBenchmark,
  jensenAlpha,
  trackingError,
  activeShare,
  informationRatio,
  rollingReturns,
  type BenchmarkDataSource,
} from "../../../src/portfolio/analytics/benchmark-comparison";

const mockSource: BenchmarkDataSource = {
  async getBenchmarkReturns(id: string) {
    if (id === "KOSPI") return [0.01, 0.02, -0.01, 0.015, 0.005];
    if (id === "KOSDAQ") return [0.005, 0.025, -0.02, 0.02, 0.01];
    return [];
  },
};

describe("benchmark-comparison — top-level", () => {
  test("compareToBenchmark returns structured BenchmarkResult vs KOSPI", async () => {
    const result = await compareToBenchmark({
      portfolioReturns: [0.015, 0.022, -0.005, 0.018, 0.008],
      benchmarkId: "KOSPI",
      source: mockSource,
      riskFreeRate: 0.035,
      portfolioWeights: { "005930": 0.5, "000660": 0.5 },
      benchmarkWeights: { "005930": 0.3, "035420": 0.7 },
    });
    expect(result.benchmarkId).toBe("KOSPI");
    expect(Number.isFinite(result.alpha)).toBe(true);
    expect(Number.isFinite(result.trackingError)).toBe(true);
    expect(Number.isFinite(result.activeShare)).toBe(true);
    expect(Number.isFinite(result.informationRatio)).toBe(true);
  });

  test("compareToBenchmark handles custom blend (weighted benchmark)", async () => {
    const result = await compareToBenchmark({
      portfolioReturns: [0.015, 0.022, -0.005, 0.018, 0.008],
      benchmarkId: "custom:KOSPI=0.7,KOSDAQ=0.3",
      source: mockSource,
      riskFreeRate: 0.035,
      portfolioWeights: {},
      benchmarkWeights: {},
    });
    expect(result.benchmarkId).toBe("custom:KOSPI=0.7,KOSDAQ=0.3");
    expect(result.benchmarkReturns.length).toBe(5);
    // Blend must be weighted average per period
    expect(result.benchmarkReturns[0]).toBeCloseTo(
      0.7 * 0.01 + 0.3 * 0.005,
      6,
    );
  });
});

describe("benchmark-comparison — individual metrics", () => {
  test("Jensen's Alpha = Rp - [Rf + beta*(Rb - Rf)]", () => {
    const a = jensenAlpha({
      portfolioReturns: [0.02, 0.03, 0.01, 0.025],
      benchmarkReturns: [0.015, 0.02, 0.005, 0.018],
      riskFreeRate: 0.003,
    });
    expect(Number.isFinite(a)).toBe(true);
  });

  test("Tracking error is stdev of (Rp - Rb) > 0", () => {
    const te = trackingError({
      portfolioReturns: [0.02, 0.03, 0.01],
      benchmarkReturns: [0.015, 0.02, 0.005],
    });
    expect(te).toBeGreaterThan(0);
  });

  test("Active share ranges in [0, 1] and is 0 for identical weights", () => {
    const w = { A: 0.5, B: 0.5 };
    expect(activeShare(w, w)).toBeCloseTo(0, 6);
    expect(activeShare({ A: 1.0 }, { B: 1.0 })).toBeCloseTo(1.0, 6);
  });

  test("Information ratio = active return / tracking error; guarded when TE=0", () => {
    const ir = informationRatio({
      portfolioReturns: [0.02, 0.02, 0.02],
      benchmarkReturns: [0.02, 0.02, 0.02],
    });
    expect(ir).toBe(0);
  });

  test("rollingReturns produces 1Y/3Y/5Y windows when enough data", () => {
    // 1260 daily returns = 5 years
    const r: number[] = Array.from({ length: 1260 }, () => 0.0004);
    const out = rollingReturns({ dailyReturns: r });
    expect(out.oneYear).not.toBeNull();
    expect(out.threeYear).not.toBeNull();
    expect(out.fiveYear).not.toBeNull();
  });

  test("rollingReturns nulls out windows that lack data", () => {
    const r: number[] = Array.from({ length: 100 }, () => 0.001);
    const out = rollingReturns({ dailyReturns: r });
    expect(out.oneYear).toBeNull();
    expect(out.threeYear).toBeNull();
    expect(out.fiveYear).toBeNull();
  });
});
