/**
 * FeatureRegistryProvider — React Context wrapping the I-1 FeatureRegistry.
 *
 * Tests: tests/portfolio/ui/feature-registry-provider.test.tsx (written first).
 *
 * Extension contract: a new feature = a new entry passed to registry.register()
 * (typically from Parts B/C seeding). Dashboard code does not change.
 */
"use client";
import React, { createContext, useContext, useMemo } from "react";
import {
  FeatureRegistry,
  FeatureEntry,
} from "../../../src/portfolio/feature-registry/registry";
import type { UiHint } from "../../../packages/shared/feature-registry-schema";

export interface FeatureRegistryContextValue {
  registry: FeatureRegistry;
  findByUiHint(hint: UiHint): FeatureEntry[];
  get(feature_id: string): FeatureEntry | undefined;
}

const FeatureRegistryContext = createContext<FeatureRegistryContextValue | null>(null);

export function createSeededRegistry(): FeatureRegistry {
  const r = new FeatureRegistry();
  r.register({
    feature_id: "portfolio.overview_widget",
    title: "Portfolio Overview",
    description: "Total KRW value of your portfolio",
    ui_hint: ["widget"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: ["portfolio_data"],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "portfolio.allocation_widget",
    title: "Sector Allocation",
    description: "Breakdown of portfolio by sector",
    ui_hint: ["widget"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: ["portfolio_data"],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "data.import_csv",
    title: "Import CSV",
    description: "Upload a broker CSV to seed transactions",
    ui_hint: ["palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: ["portfolio_data"],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "data.refresh_prices",
    title: "Refresh Prices",
    description: "Pull latest KRX quotes for your holdings",
    ui_hint: ["palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "chat.ask_question",
    title: "Ask a Question",
    description: "Open the AI chat drawer",
    ui_hint: ["palette", "drawer"],
    risk_level: "medium",
    advisory_risk: true,
    consent_required: ["advisory_notice"],
    kill_switch: true,
    version: "0.1.0",
  });
  // ---------------------------------------------------------------------------
  // ADR-056 (Stock Analysis & Information Platform reframe) — FEAT-50..FEAT-55.
  // Screeners are Layer-1 information features: objective filters on public
  // data, NO personalization, NO prescriptive advice. Therefore:
  //   risk_level: "low", advisory_risk: false
  // The Prescriptive-Advice Gate is NOT required on the filter output itself;
  // it remains required on any downstream chat rendering of screener results.
  // See handoff outputs/implementation/output-impl-I2A-addendum-FEAT50-55-en.md
  // ---------------------------------------------------------------------------
  r.register({
    feature_id: "screener.value_candidates",
    title: "Value Candidates",
    description:
      "PBR<1.5, ROE>10%, positive 5-year operating cash flow, Debt/Equity<1.0",
    ui_hint: ["widget", "palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "screener.defensive_stocks",
    title: "Defensive Stocks",
    description:
      "Low volatility (<cohort p20), dividend yield>3%, 10+ year streak, defensive sector",
    ui_hint: ["widget", "palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "screener.turnaround_candidates",
    title: "Turnaround Candidates",
    description:
      "52w price -50% to -20%, 4 consecutive positive operating quarters, Debt/Equity<1.0, ROE above sector median",
    ui_hint: ["widget", "palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "screener.dividend_aristocrats",
    title: "Dividend Aristocrats",
    description:
      "10+ year dividend streak, positive dividend growth, payout ratio<60%",
    ui_hint: ["widget", "palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "screener.consensus_upward",
    title: "Consensus Upward",
    description:
      "Consensus 12m upside>20% with upward 3-month target revision trend",
    ui_hint: ["widget", "palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "screener.esg_leaders",
    title: "ESG Leaders",
    description:
      "ESG rating A or A+ combined with top-30% financial-health percentile",
    ui_hint: ["widget", "palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  // === I-3 Analytics & Reporting — FEAT-60..65 ===
  r.register({
    feature_id: "analytics.performance",
    title: "Performance (TWR / MWR / ROI)",
    description:
      "Portfolio performance metrics: time-weighted return, money-weighted return (IRR), realized + unrealized ROI.",
    ui_hint: ["widget", "palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "analytics.risk_metrics",
    title: "Risk Metrics (Sharpe / Sortino / MDD)",
    description:
      "Sharpe, Sortino, Max Drawdown + duration, annualized volatility, Beta, Treynor.",
    ui_hint: ["widget", "palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "analytics.benchmark_comparison",
    title: "Benchmark Comparison (KOSPI / KOSDAQ)",
    description:
      "Jensen's alpha, tracking error, active share, information ratio, rolling 1Y/3Y/5Y returns against KOSPI/KOSDAQ/custom blend.",
    ui_hint: ["widget", "palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "analytics.weekly_report",
    title: "Weekly Report",
    description:
      "Structured weekly performance report. Information only — includes mandatory 참고용 disclaimer.",
    ui_hint: ["palette", "chat"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "analytics.tax_summary",
    title: "Tax Summary (세무 요약)",
    description:
      "Fiscal-year dividend income + realized capital gains summary. Reference only — 세무사 상담 권장 disclaimer attached.",
    ui_hint: ["palette", "form"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "analytics.attribution",
    title: "Attribution (Sector / Holdings / Brinson)",
    description:
      "Sector and holdings attribution plus simplified Brinson decomposition (allocation vs. selection vs. interaction).",
    ui_hint: ["widget"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  return r;
}

export function FeatureRegistryProvider(props: {
  registry?: FeatureRegistry;
  children: React.ReactNode;
}): JSX.Element {
  const value = useMemo<FeatureRegistryContextValue>(() => {
    const registry = props.registry ?? createSeededRegistry();
    return {
      registry,
      findByUiHint: (hint) => registry.findByUiHint(hint),
      get: (id) => registry.get(id),
    };
  }, [props.registry]);
  return (
    <FeatureRegistryContext.Provider value={value}>
      {props.children}
    </FeatureRegistryContext.Provider>
  );
}

export function useFeatureRegistry(): FeatureRegistryContextValue {
  const ctx = useContext(FeatureRegistryContext);
  if (!ctx) {
    throw new Error("useFeatureRegistry must be used within FeatureRegistryProvider");
  }
  return ctx;
}
