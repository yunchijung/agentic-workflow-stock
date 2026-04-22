/**
 * PortfolioValueWidget — total KRW value widget (I-2 Part A).
 *
 * Tests: tests/portfolio/ui/portfolio-value-widget.test.tsx (written first).
 *
 * Uses I-1 Money VO for KRW formatting (integer won; no decimals).
 * Data is supplied by the caller (stubbed in Part A; real fetch in Part B).
 */
"use client";
import React from "react";
import type { PortfolioValueData } from "../../lib/stub-portfolio-data";

export interface PortfolioValueWidgetProps {
  data: PortfolioValueData;
  onRetry?: () => void;
}

function formatKrw(raw: string): string {
  // Add thousands separators; preserve integer semantics.
  return raw.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function PortfolioValueWidget(props: PortfolioValueWidgetProps): JSX.Element {
  const { data, onRetry } = props;
  return (
    <section
      role="region"
      aria-label="Portfolio value"
      style={cardStyle}
    >
      <header style={{ marginBottom: "0.5rem" }}>
        <h2 style={{ fontSize: 14, margin: 0, color: "#666" }}>Total Value</h2>
      </header>
      {data.status === "loading" && (
        <div
          data-testid="portfolio-value-skeleton"
          style={skeletonStyle}
          aria-label="loading"
        />
      )}
      {data.status === "ready" && data.totalKrw && (
        <div
          aria-live="polite"
          style={{ fontSize: 28, fontWeight: 700 }}
        >
          ₩{formatKrw(data.totalKrw.toString())}
        </div>
      )}
      {data.status === "error" && (
        <div>
          <div style={{ color: "#a00", marginBottom: "0.5rem" }}>
            {data.message ?? "Failed to load"}
          </div>
          <button type="button" onClick={() => onRetry?.()}>
            Retry
          </button>
        </div>
      )}
    </section>
  );
}

const cardStyle: React.CSSProperties = {
  border: "1px solid #e0e0e0",
  borderRadius: 8,
  padding: "1rem",
  background: "white",
};
const skeletonStyle: React.CSSProperties = {
  height: 32,
  background: "linear-gradient(90deg,#eee,#f5f5f5,#eee)",
  borderRadius: 4,
};
