/**
 * Attribution engine — sector, holdings, Brinson-style decomposition.
 *
 * Tests: tests/portfolio/analytics/attribution.test.ts (written first).
 *
 * All outputs are structural information: contributions to return, decomposed
 * into allocation vs selection vs interaction. No prescriptive language.
 */

// ---------- Sector attribution ----------

export interface SectorAttributionHolding {
  ticker: string;
  sector: string;
  weight: number;
  periodReturn: number;
}

export interface SectorAttributionRow {
  sector: string;
  weight: number;
  contribution: number;
}

export interface SectorAttributionInput {
  holdings: SectorAttributionHolding[];
}

export function sectorAttribution(
  input: SectorAttributionInput,
): SectorAttributionRow[] {
  const bySector = new Map<string, SectorAttributionRow>();
  for (const h of input.holdings) {
    const row = bySector.get(h.sector) ?? {
      sector: h.sector,
      weight: 0,
      contribution: 0,
    };
    row.weight += h.weight;
    row.contribution += h.weight * h.periodReturn;
    bySector.set(h.sector, row);
  }
  return Array.from(bySector.values()).sort(
    (a, b) => Math.abs(b.contribution) - Math.abs(a.contribution),
  );
}

// ---------- Holdings attribution ----------

export interface HoldingsAttributionHolding {
  ticker: string;
  weight: number;
  periodReturn: number;
}

export interface HoldingsAttributionRow {
  ticker: string;
  weight: number;
  contribution: number;
}

export interface HoldingsAttributionInput {
  holdings: HoldingsAttributionHolding[];
}

export function holdingsAttribution(
  input: HoldingsAttributionInput,
): HoldingsAttributionRow[] {
  return input.holdings
    .map((h) => ({
      ticker: h.ticker,
      weight: h.weight,
      contribution: h.weight * h.periodReturn,
    }))
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
}

// ---------- Brinson attribution (simplified) ----------

export interface BrinsonSectorRow {
  sector: string;
  weight: number;
  sectorReturn: number;
}

export interface BrinsonInput {
  portfolio: BrinsonSectorRow[];
  benchmark: BrinsonSectorRow[];
}

export interface BrinsonResult {
  allocation: number;
  selection: number;
  interaction: number;
  total: number;
}

/**
 * Simplified Brinson decomposition:
 *   Allocation_i = (w_p_i - w_b_i) * r_b_i                — allocation effect
 *   Selection_i  = w_b_i * (r_p_i - r_b_i)                — selection effect
 *   Interaction_i = (w_p_i - w_b_i) * (r_p_i - r_b_i)     — interaction
 *   Total_i = Allocation + Selection + Interaction
 */
export function brinsonAttribution(input: BrinsonInput): BrinsonResult {
  if (input.portfolio.length === 0 && input.benchmark.length === 0) {
    return { allocation: 0, selection: 0, interaction: 0, total: 0 };
  }
  const byPortfolio = new Map<string, BrinsonSectorRow>(
    input.portfolio.map((r) => [r.sector, r]),
  );
  const byBenchmark = new Map<string, BrinsonSectorRow>(
    input.benchmark.map((r) => [r.sector, r]),
  );
  const sectors = new Set([...byPortfolio.keys(), ...byBenchmark.keys()]);

  let allocation = 0;
  let selection = 0;
  let interaction = 0;
  for (const s of sectors) {
    const p = byPortfolio.get(s) ?? {
      sector: s,
      weight: 0,
      sectorReturn: 0,
    };
    const b = byBenchmark.get(s) ?? {
      sector: s,
      weight: 0,
      sectorReturn: 0,
    };
    const weightDiff = p.weight - b.weight;
    const returnDiff = p.sectorReturn - b.sectorReturn;
    allocation += weightDiff * b.sectorReturn;
    selection += b.weight * returnDiff;
    interaction += weightDiff * returnDiff;
  }
  return {
    allocation,
    selection,
    interaction,
    total: allocation + selection + interaction,
  };
}
