/**
 * FEAT-54 Consensus-Upward screener — TDD tests (written BEFORE impl).
 *
 * Criteria (ADR-056 §808):
 *   consensusUpsidePct > 20 AND consensusRevisionTrend === "upward"
 */
import { screenConsensusUpward } from "../../../src/portfolio/screeners/consensus-upward";
import { Stock } from "../../../src/portfolio/screeners/types";

const S = (overrides: Partial<Stock> = {}): Stock => ({
  ticker: "TEST",
  consensusUpsidePct: 25,
  consensusRevisionTrend: "upward",
  ...overrides,
});

describe("FEAT-54 screenConsensusUpward", () => {
  test("1. happy path: +25% upside and upward trend -> match", () => {
    const out = screenConsensusUpward({ stocks: [S({ ticker: "A" })] });
    expect(out.screener_id).toBe("FEAT-54");
    expect(out.matches).toHaveLength(1);
    const c = out.matches[0].matchedCriteria.criteria;
    expect(c).toHaveProperty("consensusUpsidePct");
    expect(c).toHaveProperty("consensusRevisionTrend");
  });

  test("2. upside exactly 20 is EXCLUDED (strict >)", () => {
    const out = screenConsensusUpward({
      stocks: [S({ ticker: "EDGE", consensusUpsidePct: 20 })],
    });
    expect(out.matches).toHaveLength(0);
  });

  test("3. flat revision trend is EXCLUDED", () => {
    const out = screenConsensusUpward({
      stocks: [S({ ticker: "FLAT", consensusRevisionTrend: "flat" })],
    });
    expect(out.matches).toHaveLength(0);
  });

  test("4. downward trend is EXCLUDED even with high upside", () => {
    const out = screenConsensusUpward({
      stocks: [
        S({
          ticker: "DOWN",
          consensusUpsidePct: 40,
          consensusRevisionTrend: "downward",
        }),
      ],
    });
    expect(out.matches).toHaveLength(0);
  });

  test("5. empty input returns empty matches", () => {
    const out = screenConsensusUpward({ stocks: [] });
    expect(out.matches).toHaveLength(0);
  });
});
