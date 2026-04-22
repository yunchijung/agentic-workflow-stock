/**
 * AllocationWidget — sector breakdown (I-2 Part A).
 *
 * Tests: tests/portfolio/ui/allocation-widget.test.tsx (written first).
 *
 * CSS-only bars — no Recharts dep to keep Part A bundle light.
 * Percentages are re-normalized so the rendered sum is ≤ 100 (defense against
 * upstream rounding overflow).
 */
"use client";
import React from "react";

export interface SectorRow {
  name: string;
  percent: number;
}

export interface AllocationWidgetProps {
  sectors: SectorRow[];
}

function normalize(sectors: SectorRow[]): SectorRow[] {
  if (sectors.length === 0) return sectors;
  const sum = sectors.reduce((a, s) => a + Math.max(0, s.percent), 0);
  if (sum <= 100) return sectors;
  const factor = 100 / sum;
  return sectors.map((s) => ({ ...s, percent: Math.max(0, s.percent) * factor }));
}

export function AllocationWidget(props: AllocationWidgetProps): JSX.Element {
  const sectors = normalize(props.sectors);
  return (
    <section role="region" aria-label="Sector allocation" style={cardStyle}>
      <header style={{ marginBottom: "0.5rem" }}>
        <h2 style={{ fontSize: 14, margin: 0, color: "#666" }}>
          Sector Allocation
        </h2>
      </header>
      {sectors.length === 0 ? (
        <div style={{ color: "#888" }}>No positions yet</div>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {sectors.map((s) => {
            const pct = Math.round(s.percent);
            return (
              <li key={s.name} style={{ margin: "0.25rem 0" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                  }}
                >
                  <span>{s.name}</span>
                  <span>{pct}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${s.name} allocation`}
                  style={{
                    height: 6,
                    background: "#eee",
                    borderRadius: 3,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: "100%",
                      background: "#4a90e2",
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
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
