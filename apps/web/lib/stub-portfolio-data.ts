/**
 * Stub portfolio data — Part A placeholder.
 *
 * Part B replaces this with a real fetch against /api/portfolio/value and
 * /api/portfolio/allocation (see output-planning-P2-en.md T-S2-02, T-S2-05).
 */
"use client";
import { Money } from "../../../src/portfolio/money/decimal";

export interface PortfolioValueData {
  status: "loading" | "ready" | "error";
  totalKrw?: Money;
  message?: string;
}

export interface SectorAllocation {
  name: string;
  percent: number;
}

export function useStubPortfolioData(): PortfolioValueData {
  // Deterministic value for Part A demos.
  return { status: "ready", totalKrw: Money.of("12345678", "KRW") };
}

export function useStubSectorAllocation(): SectorAllocation[] {
  return [
    { name: "Semiconductor", percent: 45 },
    { name: "Finance", percent: 30 },
    { name: "Healthcare", percent: 15 },
    { name: "Consumer", percent: 10 },
  ];
}
