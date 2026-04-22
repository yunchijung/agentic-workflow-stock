/**
 * FEAT-55 ESG-Leaders screener — TDD tests (written BEFORE impl).
 *
 * Criteria (ADR-056 §808):
 *   esgRating in {"A", "A+"} AND financialHealthPercentile > 70
 */
import { screenEsgLeaders } from "../../../src/portfolio/screeners/esg-leaders";
import { Stock } from "../../../src/portfolio/screeners/types";

const S = (overrides: Partial<Stock> = {}): Stock => ({
  ticker: "TEST",
  esgRating: "A",
  financialHealthPercentile: 85,
  ...overrides,
});

describe("FEAT-55 screenEsgLeaders", () => {
  test("1. happy path: rating A, health p85 -> match", () => {
    const out = screenEsgLeaders({ stocks: [S({ ticker: "A" })] });
    expect(out.screener_id).toBe("FEAT-55");
    expect(out.matches).toHaveLength(1);
    const c = out.matches[0].matchedCriteria.criteria;
    expect(c).toHaveProperty("esgRating");
    expect(c).toHaveProperty("financialHealthPercentile");
  });

  test("2. A+ also matches", () => {
    const out = screenEsgLeaders({
      stocks: [S({ ticker: "APLUS", esgRating: "A+" })],
    });
    expect(out.matches).toHaveLength(1);
  });

  test("3. rating B+ is EXCLUDED", () => {
    const out = screenEsgLeaders({
      stocks: [S({ ticker: "BP", esgRating: "B+" })],
    });
    expect(out.matches).toHaveLength(0);
  });

  test("4. financial health percentile of 70 is EXCLUDED (strict >)", () => {
    const out = screenEsgLeaders({
      stocks: [S({ ticker: "EDGE", financialHealthPercentile: 70 })],
    });
    expect(out.matches).toHaveLength(0);
  });

  test("5. empty input returns empty matches", () => {
    const out = screenEsgLeaders({ stocks: [] });
    expect(out.matches).toHaveLength(0);
  });
});
