/**
 * BenchmarkWidget tests — TDD first.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BenchmarkWidget } from "../../../apps/web/components/widgets/BenchmarkWidget";

describe("BenchmarkWidget", () => {
  test("renders benchmark id and alpha / TE / IR rows", () => {
    render(
      <BenchmarkWidget
        result={{
          benchmarkId: "KOSPI",
          alpha: 0.012,
          trackingError: 0.05,
          activeShare: 0.6,
          informationRatio: 0.3,
          benchmarkReturns: [0.01, 0.02],
          portfolioReturns: [0.015, 0.022],
          rolling: { oneYear: 0.08, threeYear: null, fiveYear: null },
        }}
      />,
    );
    expect(screen.getByText(/KOSPI/)).toBeInTheDocument();
    expect(screen.getByText(/Alpha/i)).toBeInTheDocument();
    expect(screen.getByText(/Tracking Error/i)).toBeInTheDocument();
    expect(screen.getByText(/Information Ratio/i)).toBeInTheDocument();
  });

  test("emits chart-ready series data points", () => {
    render(
      <BenchmarkWidget
        result={{
          benchmarkId: "KOSPI",
          alpha: 0,
          trackingError: 0,
          activeShare: 0,
          informationRatio: 0,
          benchmarkReturns: [0.01, 0.02, 0.03],
          portfolioReturns: [0.012, 0.022, 0.031],
          rolling: { oneYear: null, threeYear: null, fiveYear: null },
        }}
      />,
    );
    const series = screen.getByTestId("bench-series");
    // 3 benchmark + 3 portfolio = 6 points
    expect(JSON.parse(series.getAttribute("data-points")!).length).toBe(6);
  });
});
