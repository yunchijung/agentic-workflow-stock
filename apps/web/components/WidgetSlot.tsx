/**
 * WidgetSlot — registry-driven widget host (I-2 Part A).
 *
 * Tests: tests/portfolio/ui/widget-slot.test.tsx (written first).
 *
 * Reads FeatureRegistry for entries whose ui_hint includes "widget", then
 * looks up each entry's implementation in WIDGET_REGISTRY. An error boundary
 * isolates widget crashes so one bad widget does not take down the Dashboard.
 *
 * Extension: register the FeatureEntry + set an entry in WIDGET_REGISTRY.
 * Dashboard code is never modified.
 */
"use client";
import React from "react";
import { useFeatureRegistry } from "../lib/feature-registry-provider";
import type { FeatureEntry } from "../../../src/portfolio/feature-registry/registry";
import { PortfolioValueWidget } from "./widgets/PortfolioValueWidget";
import { AllocationWidget } from "./widgets/AllocationWidget";
import { useStubPortfolioData, useStubSectorAllocation } from "../lib/stub-portfolio-data";

export type WidgetComponent = React.ComponentType<Record<string, unknown>>;
export const WIDGET_REGISTRY = new Map<string, WidgetComponent>();

// Seed the default widgets. Tests call WIDGET_REGISTRY.clear() first to inject fakes.
function PortfolioValueHost(): JSX.Element {
  const data = useStubPortfolioData();
  return <PortfolioValueWidget data={data} />;
}
function AllocationHost(): JSX.Element {
  const sectors = useStubSectorAllocation();
  return <AllocationWidget sectors={sectors} />;
}
WIDGET_REGISTRY.set("portfolio.overview_widget", PortfolioValueHost);
WIDGET_REGISTRY.set("portfolio.allocation_widget", AllocationHost);

class WidgetErrorBoundary extends React.Component<
  { children: React.ReactNode; featureId: string },
  { crashed: boolean }
> {
  state = { crashed: false };
  static getDerivedStateFromError() {
    return { crashed: true };
  }
  componentDidCatch() {
    // Intentionally silent in Part A; Part B can wire telemetry.
  }
  render() {
    if (this.state.crashed) {
      return (
        <div style={errorCardStyle}>
          <strong>Widget failed to load</strong>
          <div style={{ fontSize: 12, color: "#888" }}>{this.props.featureId}</div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Placeholder({ entry }: { entry: FeatureEntry }): JSX.Element {
  return (
    <div style={placeholderStyle}>
      <div style={{ fontWeight: 600 }}>{entry.title}</div>
      <div style={{ fontSize: 12, color: "#888" }}>{entry.feature_id}</div>
      <div style={{ fontSize: 13, marginTop: 4 }}>Coming in Part B</div>
    </div>
  );
}

export function WidgetSlot(): JSX.Element {
  const { findByUiHint } = useFeatureRegistry();
  const entries = findByUiHint("widget");
  return (
    <div style={slotStyle}>
      {entries.map((entry) => {
        const Impl = WIDGET_REGISTRY.get(entry.feature_id);
        return (
          <WidgetErrorBoundary key={entry.feature_id} featureId={entry.feature_id}>
            {Impl ? <Impl /> : <Placeholder entry={entry} />}
          </WidgetErrorBoundary>
        );
      })}
    </div>
  );
}

const slotStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "1rem",
  margin: "1rem 0",
};
const placeholderStyle: React.CSSProperties = {
  border: "1px dashed #ccc",
  borderRadius: 8,
  padding: "1rem",
  background: "#fafafa",
};
const errorCardStyle: React.CSSProperties = {
  border: "1px solid #f5c2c7",
  background: "#fdf2f2",
  color: "#842029",
  borderRadius: 8,
  padding: "1rem",
};
