/**
 * FEAT-52 Turnaround-Candidates screener — TDD tests (written BEFORE impl).
 *
 * Criteria (ADR-056 §808):
 *   priceChange52w between -0.50 and -0.20 AND
 *   last 4 quarterly operating profits all > 0 AND
 *   debtEquity < 1.0 AND
 *   roe > cohort.sectorMedianRoe[stock.sector]
 */
import { screenTurnaroundCandidates } from "../../../src/portfolio/screeners/turnaround-candidates";
import { Stock } from "../../../src/portfolio/screeners/types";

const S = (overrides: Partial<Stock> = {}): Stock => ({
  ticker: "TEST",
  sector: "industrials",
  priceChange52w: -0.35,
  quarterlyOperatingProfits: [100, 110, 120, 130],
  debtEquity: 0.4,
  roe: 12,
  ...overrides,
});

const COHORT = { sectorMedianRoe: { industrials: 8, energy: 5 } };

describe("FEAT-52 screenTurnaroundCandidates", () => {
  test("1. happy path: -35% price, 4 positive quarters, low DE, above-median ROE -> match", () => {
    const out = screenTurnaroundCandidates({
      stocks: [S({ ticker: "A" })],
      cohort: COHORT,
    });
    expect(out.screener_id).toBe("FEAT-52");
    expect(out.matches).toHaveLength(1);
    const c = out.matches[0].matchedCriteria.criteria;
    expect(c).toHaveProperty("priceChange52w");
    expect(c).toHaveProperty("quarterlyOperatingProfits");
    expect(c).toHaveProperty("debtEquity");
    expect(c).toHaveProperty("roe");
  });

  test("2. boundary: priceChange52w = -0.20 is EXCLUDED (strict between -0.50 and -0.20)", () => {
    const out = screenTurnaroundCandidates({
      stocks: [S({ ticker: "B", priceChange52w: -0.20 })],
      cohort: COHORT,
    });
    expect(out.matches).toHaveLength(0);
  });

  test("3. a single negative quarter disqualifies", () => {
    const out = screenTurnaroundCandidates({
      stocks: [
        S({ ticker: "DIP", quarterlyOperatingProfits: [100, -10, 120, 130] }),
      ],
      cohort: COHORT,
    });
    expect(out.matches).toHaveLength(0);
  });

  test("4. ROE at or below sector median is EXCLUDED (strict >)", () => {
    const out = screenTurnaroundCandidates({
      stocks: [S({ ticker: "MED", roe: 8 })],
      cohort: COHORT,
    });
    expect(out.matches).toHaveLength(0);
  });

  test("5. uses only the LAST 4 quarters when more are supplied", () => {
    const out = screenTurnaroundCandidates({
      stocks: [
        S({
          ticker: "LONG",
          quarterlyOperatingProfits: [-999, -999, 50, 60, 70, 80],
        }),
      ],
      cohort: COHORT,
    });
    expect(out.matches).toHaveLength(1);
  });

  test("6. missing sector-median entry disqualifies (cannot assert relative ROE)", () => {
    const out = screenTurnaroundCandidates({
      stocks: [S({ ticker: "UNK", sector: "misc" })],
      cohort: COHORT,
    });
    expect(out.matches).toHaveLength(0);
  });
});
