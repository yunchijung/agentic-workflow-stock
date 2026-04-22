/**
 * FEAT-50 Value-Candidates screener — TDD tests (written BEFORE impl).
 *
 * Criteria (ADR-056 §808):
 *   pbr < 1.5 AND roe > 10 AND operatingCashFlow5y > 0 AND debtEquity < 1.0
 *
 * The screener is pure: given (stocks) → deterministic (matches).
 */
import { screenValueCandidates } from "../../../src/portfolio/screeners/value-candidates";
import { Stock } from "../../../src/portfolio/screeners/types";

const S = (overrides: Partial<Stock> = {}): Stock => ({
  ticker: "TEST",
  pbr: 1.0,
  roe: 15,
  operatingCashFlow5y: 1_000_000,
  debtEquity: 0.5,
  ...overrides,
});

describe("FEAT-50 screenValueCandidates", () => {
  test("1. happy path: stock meeting all four criteria is included", () => {
    const out = screenValueCandidates({ stocks: [S({ ticker: "A" })] });
    expect(out.screener_id).toBe("FEAT-50");
    expect(out.matches).toHaveLength(1);
    expect(out.matches[0].stock.ticker).toBe("A");
    expect(out.matches[0].matchedCriteria.criteria).toHaveProperty("pbr");
    expect(out.matches[0].matchedCriteria.criteria).toHaveProperty("roe");
    expect(out.matches[0].matchedCriteria.criteria).toHaveProperty(
      "operatingCashFlow5y",
    );
    expect(out.matches[0].matchedCriteria.criteria).toHaveProperty("debtEquity");
  });

  test("2. boundary: pbr exactly 1.5 is EXCLUDED (strict <)", () => {
    const out = screenValueCandidates({ stocks: [S({ ticker: "B", pbr: 1.5 })] });
    expect(out.matches).toHaveLength(0);
  });

  test("3. boundary: roe exactly 10 is EXCLUDED (strict >)", () => {
    const out = screenValueCandidates({ stocks: [S({ ticker: "C", roe: 10 })] });
    expect(out.matches).toHaveLength(0);
  });

  test("4. empty input returns empty matches, screener_id set, considered=0", () => {
    const out = screenValueCandidates({ stocks: [] });
    expect(out.matches).toHaveLength(0);
    expect(out.considered).toBe(0);
    expect(out.screener_id).toBe("FEAT-50");
  });

  test("5. mixed: only passing stocks remain, explanation strings are non-empty", () => {
    const stocks: Stock[] = [
      S({ ticker: "PASS1", pbr: 0.8, roe: 20 }),
      S({ ticker: "FAIL_PBR", pbr: 2.0 }),
      S({ ticker: "FAIL_ROE", roe: 5 }),
      S({ ticker: "FAIL_OCF", operatingCashFlow5y: -500 }),
      S({ ticker: "FAIL_DE", debtEquity: 1.2 }),
      S({ ticker: "PASS2", pbr: 1.49, roe: 10.1 }),
    ];
    const out = screenValueCandidates({ stocks });
    const tickers = out.matches.map((m) => m.stock.ticker).sort();
    expect(tickers).toEqual(["PASS1", "PASS2"]);
    expect(out.considered).toBe(6);
    for (const m of out.matches) {
      for (const v of Object.values(m.matchedCriteria.criteria)) {
        expect(v.length).toBeGreaterThan(0);
      }
    }
  });

  test("6. missing fields disqualify (don't throw)", () => {
    const stocks: Stock[] = [
      { ticker: "MISSING_PBR", roe: 15, operatingCashFlow5y: 1, debtEquity: 0.3 },
      S({ ticker: "OK" }),
    ];
    const out = screenValueCandidates({ stocks });
    expect(out.matches.map((m) => m.stock.ticker)).toEqual(["OK"]);
  });
});
