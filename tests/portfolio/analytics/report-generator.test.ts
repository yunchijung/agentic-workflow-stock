/**
 * Report generator tests — TDD first.
 *
 * Weekly/monthly/tax summary reports. Enforces:
 *   - Mandatory disclaimer ("세무사 상담 권장") on tax summary
 *   - No prescriptive language (no 'buy'/'sell'/'매수'/'매도') in any report
 *   - Structured `Report` output (not rendered HTML)
 */
import { Money } from "../../../src/portfolio/money/decimal";
import type { Portfolio } from "../../../src/portfolio/data/types";
import {
  generateWeeklyReport,
  generateMonthlyReport,
  generateTaxSummary,
  shouldScheduleReport,
} from "../../../src/portfolio/analytics/report-generator";

const emptyPortfolio: Portfolio = {
  positions: [],
  transactions: [],
  asOf: "2026-04-22",
};

describe("report-generator — weekly/monthly", () => {
  test("weekly report has kind='weekly' and structured sections", () => {
    const r = generateWeeklyReport({
      portfolio: emptyPortfolio,
      periodStart: "2026-04-15",
      periodEnd: "2026-04-22",
      currentPrices: {},
      subPeriodReturns: [],
      irrCashflows: [],
    });
    expect(r.kind).toBe("weekly");
    expect(r.periodStart).toBe("2026-04-15");
    expect(r.periodEnd).toBe("2026-04-22");
    expect(r.disclaimer).toContain("참고용");
    expect(r.sections.length).toBeGreaterThan(0);
  });

  test("monthly report has kind='monthly'", () => {
    const r = generateMonthlyReport({
      portfolio: emptyPortfolio,
      periodStart: "2026-03-22",
      periodEnd: "2026-04-22",
      currentPrices: {},
      subPeriodReturns: [],
      irrCashflows: [],
    });
    expect(r.kind).toBe("monthly");
  });

  test("no prescriptive verbs leak into report body (ADR-056)", () => {
    const r = generateWeeklyReport({
      portfolio: emptyPortfolio,
      periodStart: "2026-04-15",
      periodEnd: "2026-04-22",
      currentPrices: {},
      subPeriodReturns: [],
      irrCashflows: [],
    });
    const body = JSON.stringify(r);
    expect(body).not.toMatch(/\b(buy|sell|매수|매도|추천)\b/i);
  });
});

describe("report-generator — tax summary (DISCLAIMER BOUND)", () => {
  test("tax summary MUST contain '세무사 상담 권장' disclaimer", () => {
    const r = generateTaxSummary({
      portfolio: emptyPortfolio,
      fiscalYear: 2025,
      currentPrices: {},
    });
    expect(r.disclaimer).toContain("세무사 상담 권장");
    expect(r.disclaimer).toContain("참고용");
  });

  test("tax summary is kind='tax' and exposes fiscalYear", () => {
    const r = generateTaxSummary({
      portfolio: emptyPortfolio,
      fiscalYear: 2025,
      currentPrices: {},
    });
    expect(r.kind).toBe("tax");
    expect(r.fiscalYear).toBe(2025);
  });

  test("tax summary includes dividendIncomeTotal + capitalGainsRealized fields", () => {
    const r = generateTaxSummary({
      portfolio: {
        positions: [],
        transactions: [
          {
            kind: "dividend",
            ticker: "005930",
            amount: Money.of(50000, "KRW"),
            tradedAt: "2025-06-15",
          },
        ],
        asOf: "2025-12-31",
      },
      fiscalYear: 2025,
      currentPrices: {},
    });
    expect(r.dividendIncomeTotal.toJSON()).toEqual({
      amount: "50000",
      currency: "KRW",
    });
    expect(r.capitalGainsRealized).toBeDefined();
  });
});

describe("schedulers (pure logic)", () => {
  test("weekly scheduler fires on Monday", () => {
    // 2026-04-20 is a Monday
    expect(shouldScheduleReport("weekly", "2026-04-20")).toBe(true);
    expect(shouldScheduleReport("weekly", "2026-04-21")).toBe(false);
  });

  test("monthly scheduler fires on day 1 of month", () => {
    expect(shouldScheduleReport("monthly", "2026-04-01")).toBe(true);
    expect(shouldScheduleReport("monthly", "2026-04-15")).toBe(false);
  });
});
