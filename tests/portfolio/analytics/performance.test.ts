/**
 * Performance engine tests — TDD first.
 *
 * Covers TWR, MWR (IRR via Newton-Raphson + bisection fallback),
 * ROI (realized + unrealized), empty portfolio, zero-cost-basis guard,
 * dividend/split handling, KRW/USD currency awareness.
 */
import { Money } from "../../../src/portfolio/money/decimal";
import type {
  Portfolio,
  Position,
  Transaction,
} from "../../../src/portfolio/data/types";
import {
  computeTWR,
  computeMWR,
  computeROI,
  computePerformance,
  EmptyPortfolioError,
} from "../../../src/portfolio/analytics/performance";

const krw = (v: number) => Money.of(v, "KRW");
const usd = (v: number) => Money.of(v, "USD");

function buildPortfolio(
  positions: Position[],
  transactions: Transaction[],
  asOf = "2026-04-22",
): Portfolio {
  return { positions, transactions, asOf };
}

describe("performance — TWR", () => {
  test("TWR is geometrically linked across sub-periods (handles cash flow)", () => {
    // Period 1: 1,000,000 → 1,100,000 (10%)
    // Cash inflow: +500,000 at boundary
    // Period 2: 1,600,000 → 1,760,000 (10%)
    // TWR = (1.10 * 1.10) - 1 = 0.21
    const twr = computeTWR({
      subPeriodReturns: [0.1, 0.1],
    });
    expect(twr).toBeCloseTo(0.21, 6);
  });

  test("TWR returns 0 for empty sub-period list (no data, not NaN)", () => {
    const twr = computeTWR({ subPeriodReturns: [] });
    expect(twr).toBe(0);
  });

  test("TWR handles negative sub-period returns", () => {
    // -10%, +5% → 0.9 * 1.05 - 1 = -0.055
    const twr = computeTWR({ subPeriodReturns: [-0.1, 0.05] });
    expect(twr).toBeCloseTo(-0.055, 6);
  });
});

describe("performance — MWR (IRR)", () => {
  test("MWR solves simple single-period IRR (10% return)", () => {
    // -100 now, +110 in 1 year → IRR ~ 10%
    const irr = computeMWR({
      cashflows: [
        { amountMajor: -100, daysFromStart: 0 },
        { amountMajor: 110, daysFromStart: 365 },
      ],
      tolerance: 1e-6,
    });
    expect(irr).toBeCloseTo(0.1, 4);
  });

  test("MWR converges on multi-cashflow schedule via Newton-Raphson", () => {
    const irr = computeMWR({
      cashflows: [
        { amountMajor: -1000, daysFromStart: 0 },
        { amountMajor: -500, daysFromStart: 182 },
        { amountMajor: 1650, daysFromStart: 365 },
      ],
      tolerance: 1e-6,
    });
    // Implied rate between the two inflows, solver converges.
    expect(irr).toBeGreaterThan(0.04);
    expect(irr).toBeLessThan(0.15);
  });

  test("MWR returns 0 when all cashflows net to zero", () => {
    const irr = computeMWR({
      cashflows: [
        { amountMajor: -100, daysFromStart: 0 },
        { amountMajor: 100, daysFromStart: 365 },
      ],
      tolerance: 1e-6,
    });
    expect(Math.abs(irr)).toBeLessThan(1e-4);
  });

  test("MWR falls back to bisection when Newton-Raphson diverges", () => {
    // Pathological: very steep gradient. Solver must still return a finite root.
    const irr = computeMWR({
      cashflows: [
        { amountMajor: -10, daysFromStart: 0 },
        { amountMajor: 1, daysFromStart: 100 },
        { amountMajor: 1, daysFromStart: 200 },
        { amountMajor: 1, daysFromStart: 300 },
        { amountMajor: 12, daysFromStart: 365 },
      ],
      tolerance: 1e-6,
    });
    expect(Number.isFinite(irr)).toBe(true);
  });
});

describe("performance — ROI", () => {
  test("ROI splits realized vs unrealized P&L", () => {
    // Bought 10 @ 10,000 KRW. Sold 5 @ 12,000. Current price 11,000 for remaining 5.
    const positions: Position[] = [
      { ticker: "005930", qty: 5, avgCost: krw(10000), broker: "kiwoom" },
    ];
    const transactions: Transaction[] = [
      {
        kind: "buy",
        ticker: "005930",
        qty: 10,
        price: krw(10000),
        tradedAt: "2026-01-01",
      },
      {
        kind: "sell",
        ticker: "005930",
        qty: 5,
        price: krw(12000),
        tradedAt: "2026-03-01",
      },
    ];
    const roi = computeROI({
      portfolio: buildPortfolio(positions, transactions),
      currentPrices: { "005930": krw(11000) },
    });
    // Realized: (12000 - 10000) * 5 = 10,000
    // Unrealized: (11000 - 10000) * 5 = 5,000
    // Total cost basis: 10,000 * 10 = 100,000
    // ROI = 15,000 / 100,000 = 0.15
    expect(roi.roi).toBeCloseTo(0.15, 6);
    expect(roi.realized.toJSON()).toEqual({ amount: "10000", currency: "KRW" });
    expect(roi.unrealized.toJSON()).toEqual({
      amount: "5000",
      currency: "KRW",
    });
  });

  test("ROI divides-by-zero guard → returns 0 when cost basis is zero", () => {
    const roi = computeROI({
      portfolio: buildPortfolio([], []),
      currentPrices: {},
    });
    expect(roi.roi).toBe(0);
  });

  test("ROI currency-aware: USD position computes in USD", () => {
    const positions: Position[] = [
      { ticker: "AAPL", qty: 10, avgCost: usd(150), broker: "ibkr" },
    ];
    const transactions: Transaction[] = [
      {
        kind: "buy",
        ticker: "AAPL",
        qty: 10,
        price: usd(150),
        tradedAt: "2026-01-01",
      },
    ];
    const roi = computeROI({
      portfolio: buildPortfolio(positions, transactions),
      currentPrices: { AAPL: usd(180) },
    });
    expect(roi.unrealized.currency).toBe("USD");
    expect(roi.roi).toBeCloseTo(0.2, 6);
  });

  test("ROI applies dividends to realized P&L", () => {
    const positions: Position[] = [
      { ticker: "005930", qty: 10, avgCost: krw(10000), broker: "kiwoom" },
    ];
    const transactions: Transaction[] = [
      {
        kind: "buy",
        ticker: "005930",
        qty: 10,
        price: krw(10000),
        tradedAt: "2026-01-01",
      },
      {
        kind: "dividend",
        ticker: "005930",
        amount: krw(3000),
        tradedAt: "2026-03-15",
      },
    ];
    const roi = computeROI({
      portfolio: buildPortfolio(positions, transactions),
      currentPrices: { "005930": krw(10000) },
    });
    // Realized P&L = dividend only = 3,000 KRW
    expect(roi.realized.toJSON()).toEqual({ amount: "3000", currency: "KRW" });
    expect(roi.roi).toBeCloseTo(0.03, 6);
  });
});

describe("performance — top-level computePerformance", () => {
  test("empty portfolio returns structured zeros (no NaN, no throw)", () => {
    const perf = computePerformance({
      portfolio: buildPortfolio([], []),
      currentPrices: {},
      subPeriodReturns: [],
      irrCashflows: [],
    });
    expect(perf.twr).toBe(0);
    expect(perf.mwr).toBe(0);
    expect(perf.roi).toBe(0);
  });

  test("empty explicit flag throws EmptyPortfolioError on strict mode", () => {
    expect(() =>
      computePerformance({
        portfolio: buildPortfolio([], []),
        currentPrices: {},
        subPeriodReturns: [],
        irrCashflows: [],
        strict: true,
      }),
    ).toThrow(EmptyPortfolioError);
  });
});
