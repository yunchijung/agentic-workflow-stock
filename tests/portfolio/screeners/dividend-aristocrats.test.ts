/**
 * FEAT-53 Dividend-Aristocrats screener — TDD tests (written BEFORE impl).
 *
 * Criteria (ADR-056 §808):
 *   dividendStreak >= 10 AND dividendGrowthRate > 0 AND payoutRatio < 0.60
 */
import { screenDividendAristocrats } from "../../../src/portfolio/screeners/dividend-aristocrats";
import { Stock } from "../../../src/portfolio/screeners/types";

const S = (overrides: Partial<Stock> = {}): Stock => ({
  ticker: "TEST",
  dividendStreak: 20,
  dividendGrowthRate: 0.05,
  payoutRatio: 0.40,
  ...overrides,
});

describe("FEAT-53 screenDividendAristocrats", () => {
  test("1. happy path: 20y streak, +5% growth, 40% payout -> match", () => {
    const out = screenDividendAristocrats({ stocks: [S({ ticker: "A" })] });
    expect(out.screener_id).toBe("FEAT-53");
    expect(out.matches).toHaveLength(1);
    const c = out.matches[0].matchedCriteria.criteria;
    expect(c).toHaveProperty("dividendStreak");
    expect(c).toHaveProperty("dividendGrowthRate");
    expect(c).toHaveProperty("payoutRatio");
  });

  test("2. flat dividend growth (0) is EXCLUDED (strict >)", () => {
    const out = screenDividendAristocrats({
      stocks: [S({ ticker: "FLAT", dividendGrowthRate: 0 })],
    });
    expect(out.matches).toHaveLength(0);
  });

  test("3. payout ratio of 0.60 is EXCLUDED (strict <)", () => {
    const out = screenDividendAristocrats({
      stocks: [S({ ticker: "EDGE", payoutRatio: 0.60 })],
    });
    expect(out.matches).toHaveLength(0);
  });

  test("4. streak of 9 is EXCLUDED, 10 is INCLUDED", () => {
    const out = screenDividendAristocrats({
      stocks: [
        S({ ticker: "NINE", dividendStreak: 9 }),
        S({ ticker: "TEN", dividendStreak: 10 }),
      ],
    });
    expect(out.matches.map((m) => m.stock.ticker)).toEqual(["TEN"]);
  });

  test("5. empty input returns empty matches", () => {
    const out = screenDividendAristocrats({ stocks: [] });
    expect(out.matches).toHaveLength(0);
  });
});
