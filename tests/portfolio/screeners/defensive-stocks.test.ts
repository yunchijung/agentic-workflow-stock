/**
 * FEAT-51 Defensive-Stocks screener — TDD tests (written BEFORE impl).
 *
 * Criteria (ADR-056 §808):
 *   volatility12m < cohort.p20 AND dividendYield > 3 AND
 *   dividendStreak >= 10 AND sector in defensiveSet
 */
import { screenDefensiveStocks } from "../../../src/portfolio/screeners/defensive-stocks";
import { Stock } from "../../../src/portfolio/screeners/types";

const S = (overrides: Partial<Stock> = {}): Stock => ({
  ticker: "TEST",
  sector: "utilities",
  volatility12m: 0.10,
  dividendYield: 4.0,
  dividendStreak: 15,
  ...overrides,
});

describe("FEAT-51 screenDefensiveStocks", () => {
  test("1. happy path: defensive sector, low vol, high yield, long streak -> match", () => {
    const out = screenDefensiveStocks({
      stocks: [S({ ticker: "A" })],
      cohort: { volatility12mP20: 0.15 },
    });
    expect(out.screener_id).toBe("FEAT-51");
    expect(out.matches).toHaveLength(1);
    const c = out.matches[0].matchedCriteria.criteria;
    expect(c).toHaveProperty("volatility12m");
    expect(c).toHaveProperty("dividendYield");
    expect(c).toHaveProperty("dividendStreak");
    expect(c).toHaveProperty("sector");
  });

  test("2. cyclical sector is EXCLUDED even if other criteria pass", () => {
    const out = screenDefensiveStocks({
      stocks: [S({ ticker: "B", sector: "technology" })],
      cohort: { volatility12mP20: 0.15 },
    });
    expect(out.matches).toHaveLength(0);
  });

  test("3. volatility at or above cohort p20 is EXCLUDED (strict <)", () => {
    const out = screenDefensiveStocks({
      stocks: [S({ ticker: "C", volatility12m: 0.15 })],
      cohort: { volatility12mP20: 0.15 },
    });
    expect(out.matches).toHaveLength(0);
  });

  test("4. dividend streak of 9 is EXCLUDED, 10 is INCLUDED (>= 10)", () => {
    const out = screenDefensiveStocks({
      stocks: [
        S({ ticker: "STREAK9", dividendStreak: 9 }),
        S({ ticker: "STREAK10", dividendStreak: 10 }),
      ],
      cohort: { volatility12mP20: 0.15 },
    });
    expect(out.matches.map((m) => m.stock.ticker)).toEqual(["STREAK10"]);
  });

  test("5. empty input returns empty matches", () => {
    const out = screenDefensiveStocks({ stocks: [] });
    expect(out.matches).toHaveLength(0);
    expect(out.considered).toBe(0);
  });

  test("6. without cohort stats, screener computes p20 from stocks", () => {
    // Five stocks — p20 threshold position should exclude the highest-vol one.
    const stocks: Stock[] = [
      S({ ticker: "A", volatility12m: 0.05 }),
      S({ ticker: "B", volatility12m: 0.08 }),
      S({ ticker: "C", volatility12m: 0.10 }),
      S({ ticker: "D", volatility12m: 0.12 }),
      S({ ticker: "E", volatility12m: 0.20 }),
    ];
    const out = screenDefensiveStocks({ stocks });
    // At least A must pass (lowest vol); highest-vol (E) must not.
    const tickers = out.matches.map((m) => m.stock.ticker);
    expect(tickers).toContain("A");
    expect(tickers).not.toContain("E");
  });
});
