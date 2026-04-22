/**
 * Report generator — weekly / monthly / tax summary.
 *
 * Tests: tests/portfolio/analytics/report-generator.test.ts (written first).
 *
 * ADR-056 posture:
 *   Every report body MUST be free of prescriptive verbs (buy/sell/매수/매도/추천).
 *   Reports are structured data (not rendered HTML/PDF) so downstream
 *   presentation layers can decide format.
 *
 * HR-09 disclaimer path:
 *   Korean disclaimer strings are constants here so legal counsel can swap
 *   them in a single location.
 */
import type { Portfolio, Transaction } from "../data/types";
import type { Money } from "../money/decimal";
import { Money as MoneyClass } from "../money/decimal";
import { computePerformance } from "./performance";
import type { Cashflow, Report, ReportSection, TaxSummary } from "./types";

// ---------- Disclaimer copy (HR-09 swap point) ----------

export const WEEKLY_MONTHLY_DISCLAIMER_KO =
  "본 리포트는 참고용 정보이며 투자 자문이 아닙니다. " +
  "투자 판단 및 그 결과에 대한 책임은 투자자 본인에게 있습니다.";

export const TAX_DISCLAIMER_KO =
  "본 세무 요약은 참고용 정보이며 세무 자문이 아닙니다. " +
  "정확한 세무 신고 및 공제 판단은 세무사 상담 권장합니다. " +
  "본 서비스는 특정 종목의 매수/매도를 권유하지 않습니다.";

// ---------- Weekly / Monthly ----------

export interface PeriodReportInput {
  portfolio: Portfolio;
  periodStart: string;
  periodEnd: string;
  currentPrices: Record<string, Money>;
  subPeriodReturns: number[];
  irrCashflows: Cashflow[];
}

function periodSections(input: PeriodReportInput): ReportSection[] {
  const perf = computePerformance({
    portfolio: input.portfolio,
    currentPrices: input.currentPrices,
    subPeriodReturns: input.subPeriodReturns,
    irrCashflows: input.irrCashflows,
  });
  const fmtPct = (x: number) => (x * 100).toFixed(2) + "%";
  const performanceSection: ReportSection = {
    title: "성과 요약 (Performance Summary)",
    rows: [
      { label: "TWR (시간가중 수익률)", value: fmtPct(perf.twr) },
      { label: "MWR (자금가중 수익률)", value: fmtPct(perf.mwr) },
      { label: "ROI (realized + unrealized)", value: fmtPct(perf.roi) },
      { label: "Realized P&L", value: perf.realized.toString() + " " + perf.realized.currency },
      { label: "Unrealized P&L", value: perf.unrealized.toString() + " " + perf.unrealized.currency },
    ],
  };
  const holdingsSection: ReportSection = {
    title: "보유 종목 (Holdings Overview)",
    rows: input.portfolio.positions.map((p) => ({
      label: p.ticker,
      value: `${p.qty} shares @ avg ${p.avgCost.toString()} ${p.avgCost.currency}`,
    })),
  };
  return [performanceSection, holdingsSection];
}

export function generateWeeklyReport(input: PeriodReportInput): Report {
  return {
    kind: "weekly",
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    asOf: input.portfolio.asOf,
    sections: periodSections(input),
    disclaimer: WEEKLY_MONTHLY_DISCLAIMER_KO,
  };
}

export function generateMonthlyReport(input: PeriodReportInput): Report {
  return {
    kind: "monthly",
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    asOf: input.portfolio.asOf,
    sections: periodSections(input),
    disclaimer: WEEKLY_MONTHLY_DISCLAIMER_KO,
  };
}

// ---------- Tax Summary ----------

export interface TaxSummaryInput {
  portfolio: Portfolio;
  fiscalYear: number;
  currentPrices: Record<string, Money>;
}

function detectCurrency(portfolio: Portfolio): "KRW" | "USD" {
  for (const p of portfolio.positions) return p.avgCost.currency;
  for (const t of portfolio.transactions) {
    if (t.kind === "dividend") return t.amount.currency;
    if (t.kind === "buy" || t.kind === "sell") return t.price.currency;
  }
  return "KRW";
}

function txYear(t: Transaction): number {
  return parseInt(t.tradedAt.slice(0, 4), 10);
}

export function generateTaxSummary(input: TaxSummaryInput): TaxSummary {
  const currency = detectCurrency(input.portfolio);
  const zero = MoneyClass.of(0, currency);
  let dividendIncomeTotal: Money = zero;
  let capitalGainsRealized: Money = zero;

  for (const tx of input.portfolio.transactions) {
    if (txYear(tx) !== input.fiscalYear) continue;
    if (tx.kind === "dividend") {
      dividendIncomeTotal = dividendIncomeTotal.add(tx.amount);
    } else if (tx.kind === "sell") {
      const pos = input.portfolio.positions.find(
        (p) => p.ticker === tx.ticker,
      );
      const basis = pos?.avgCost ?? tx.price;
      const gain = tx.price.minus(basis).times(tx.qty);
      capitalGainsRealized = capitalGainsRealized.add(gain);
    }
  }

  const sections: ReportSection[] = [
    {
      title: `${input.fiscalYear} 회계연도 요약`,
      rows: [
        {
          label: "배당소득 합계 (Dividend Income)",
          value: dividendIncomeTotal.toString() + " " + dividendIncomeTotal.currency,
        },
        {
          label: "실현 양도손익 (Capital Gains Realized)",
          value: capitalGainsRealized.toString() + " " + capitalGainsRealized.currency,
        },
        {
          label: "금융소득종합과세 기준",
          value: "연 2,000만 원 초과 시 종합과세 대상 (참고)",
        },
      ],
    },
  ];

  return {
    kind: "tax",
    periodStart: `${input.fiscalYear}-01-01`,
    periodEnd: `${input.fiscalYear}-12-31`,
    asOf: input.portfolio.asOf,
    sections,
    disclaimer: TAX_DISCLAIMER_KO,
    fiscalYear: input.fiscalYear,
    dividendIncomeTotal,
    capitalGainsRealized,
  };
}

// ---------- Scheduler ----------

export type ScheduleKind = "weekly" | "monthly" | "quarterly";

/**
 * Pure scheduling predicate. Returns true when a report of the given kind
 * should fire on the given date. Actual scheduling infrastructure (cron,
 * worker queue) is I-4 scope.
 *   weekly  → Mondays
 *   monthly → day 1 of month
 *   quarterly → day 1 of Jan/Apr/Jul/Oct
 */
export function shouldScheduleReport(
  kind: ScheduleKind,
  isoDate: string,
): boolean {
  const d = new Date(isoDate + "T00:00:00Z");
  if (kind === "weekly") return d.getUTCDay() === 1; // Monday = 1
  if (kind === "monthly") return d.getUTCDate() === 1;
  if (kind === "quarterly") {
    const month = d.getUTCMonth(); // 0-indexed
    return d.getUTCDate() === 1 && [0, 3, 6, 9].includes(month);
  }
  return false;
}
