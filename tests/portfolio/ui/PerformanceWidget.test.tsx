/**
 * PerformanceWidget tests — TDD first.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { PerformanceWidget } from "../../../apps/web/components/widgets/PerformanceWidget";

describe("PerformanceWidget", () => {
  test("renders TWR, MWR, ROI labels", () => {
    render(
      <PerformanceWidget
        metrics={{
          twr: 0.12,
          mwr: 0.115,
          roi: 0.14,
          realizedMajor: "100000",
          unrealizedMajor: "50000",
          currency: "KRW",
          risk: null,
        }}
        period="1M"
      />,
    );
    expect(screen.getByText(/TWR/i)).toBeInTheDocument();
    expect(screen.getByText(/MWR/i)).toBeInTheDocument();
    expect(screen.getByText(/ROI/i)).toBeInTheDocument();
  });

  test("renders period selector with current period marked", () => {
    render(
      <PerformanceWidget
        metrics={{
          twr: 0,
          mwr: 0,
          roi: 0,
          realizedMajor: "0",
          unrealizedMajor: "0",
          currency: "KRW",
          risk: null,
        }}
        period="3M"
      />,
    );
    expect(screen.getByTestId("period-3M")).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  test("empty state is non-NaN (displays 0.00%)", () => {
    render(
      <PerformanceWidget
        metrics={{
          twr: 0,
          mwr: 0,
          roi: 0,
          realizedMajor: "0",
          unrealizedMajor: "0",
          currency: "KRW",
          risk: null,
        }}
        period="1M"
      />,
    );
    const zeros = screen.getAllByText(/0\.00%/);
    expect(zeros.length).toBeGreaterThanOrEqual(3);
  });
});
