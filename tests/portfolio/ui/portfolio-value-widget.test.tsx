/**
 * @jest-environment jsdom
 *
 * PortfolioValueWidget — tests precede implementation (TDD; I-2 Part A).
 *
 * Contract:
 *   1. Renders KRW total formatted via Money (integer won, no decimals, with grouping).
 *   2. Loading state shows skeleton marker.
 *   3. Error state shows retry button.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import { PortfolioValueWidget } from "../../../apps/web/components/widgets/PortfolioValueWidget";
import { Money } from "../../../src/portfolio/money/decimal";

describe("PortfolioValueWidget", () => {
  test("renders KRW formatted total", () => {
    render(
      <PortfolioValueWidget
        data={{ status: "ready", totalKrw: Money.of("12345678", "KRW") }}
      />,
    );
    // Value should contain the underlying integer won representation
    const region = screen.getByRole("region", { name: /portfolio value/i });
    expect(region).toHaveTextContent(/12[,\s]?345[,\s]?678|12345678/);
  });

  test("loading state shows skeleton", () => {
    render(<PortfolioValueWidget data={{ status: "loading" }} />);
    expect(screen.getByTestId("portfolio-value-skeleton")).toBeInTheDocument();
  });

  test("error state shows retry button", () => {
    render(
      <PortfolioValueWidget
        data={{ status: "error", message: "network failed" }}
      />,
    );
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
    expect(screen.getByText(/network failed/i)).toBeInTheDocument();
  });
});
