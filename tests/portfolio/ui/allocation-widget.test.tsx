/**
 * @jest-environment jsdom
 *
 * AllocationWidget — tests precede implementation (TDD; I-2 Part A).
 *
 * Contract:
 *   1. Renders one row per sector with name and percentage.
 *   2. Sum of rendered percentages is ≤ 100 (defense against rounding overflow).
 *   3. Empty state renders friendly copy when no sectors.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import { AllocationWidget } from "../../../apps/web/components/widgets/AllocationWidget";

describe("AllocationWidget", () => {
  test("renders one row per sector with percentage", () => {
    render(
      <AllocationWidget
        sectors={[
          { name: "Semiconductor", percent: 45 },
          { name: "Finance", percent: 30 },
          { name: "Healthcare", percent: 25 },
        ]}
      />,
    );
    expect(screen.getByText("Semiconductor")).toBeInTheDocument();
    expect(screen.getByText("Finance")).toBeInTheDocument();
    expect(screen.getByText("Healthcare")).toBeInTheDocument();
    expect(screen.getByText("45%")).toBeInTheDocument();
  });

  test("rendered percentages sum to ≤ 100", () => {
    render(
      <AllocationWidget
        sectors={[
          { name: "A", percent: 60 },
          { name: "B", percent: 50 }, // intentionally overflows input
        ]}
      />,
    );
    const bars = screen.getAllByRole("progressbar");
    const total = bars.reduce((acc, bar) => {
      const v = Number(bar.getAttribute("aria-valuenow") ?? "0");
      return acc + v;
    }, 0);
    expect(total).toBeLessThanOrEqual(100);
  });

  test("empty state renders friendly copy", () => {
    render(<AllocationWidget sectors={[]} />);
    expect(screen.getByText(/no positions yet/i)).toBeInTheDocument();
  });
});
