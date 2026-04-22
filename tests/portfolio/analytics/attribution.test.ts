/**
 * Attribution tests — TDD first.
 *
 * Sector attribution, holdings attribution, simplified Brinson.
 */
import {
  sectorAttribution,
  holdingsAttribution,
  brinsonAttribution,
} from "../../../src/portfolio/analytics/attribution";

describe("attribution — sector", () => {
  test("sector attribution sums weight*return by sector", () => {
    const rows = sectorAttribution({
      holdings: [
        { ticker: "005930", sector: "tech", weight: 0.4, periodReturn: 0.05 },
        { ticker: "000660", sector: "tech", weight: 0.2, periodReturn: 0.1 },
        { ticker: "055550", sector: "financials", weight: 0.4, periodReturn: -0.02 },
      ],
    });
    const tech = rows.find((r) => r.sector === "tech")!;
    const fin = rows.find((r) => r.sector === "financials")!;
    // Tech contribution: 0.4*0.05 + 0.2*0.1 = 0.04
    expect(tech.contribution).toBeCloseTo(0.04, 6);
    // Financials: 0.4 * -0.02 = -0.008
    expect(fin.contribution).toBeCloseTo(-0.008, 6);
    expect(tech.weight).toBeCloseTo(0.6, 6);
  });
});

describe("attribution — holdings", () => {
  test("holdings attribution sorts by absolute contribution descending", () => {
    const rows = holdingsAttribution({
      holdings: [
        { ticker: "A", weight: 0.3, periodReturn: 0.01 },
        { ticker: "B", weight: 0.5, periodReturn: 0.2 },
        { ticker: "C", weight: 0.2, periodReturn: -0.1 },
      ],
    });
    expect(rows[0].ticker).toBe("B"); // 0.1 contribution
    expect(rows[1].ticker).toBe("C"); // -0.02 abs > 0.003
    expect(rows[2].ticker).toBe("A");
  });
});

describe("attribution — Brinson", () => {
  test("Brinson decomposes allocation vs selection", () => {
    const r = brinsonAttribution({
      portfolio: [
        { sector: "tech", weight: 0.6, sectorReturn: 0.08 },
        { sector: "financials", weight: 0.4, sectorReturn: 0.02 },
      ],
      benchmark: [
        { sector: "tech", weight: 0.4, sectorReturn: 0.06 },
        { sector: "financials", weight: 0.6, sectorReturn: 0.03 },
      ],
    });
    expect(Number.isFinite(r.allocation)).toBe(true);
    expect(Number.isFinite(r.selection)).toBe(true);
    expect(Number.isFinite(r.interaction)).toBe(true);
    expect(Number.isFinite(r.total)).toBe(true);
  });

  test("Brinson returns zeros for empty input (no NaN)", () => {
    const r = brinsonAttribution({ portfolio: [], benchmark: [] });
    expect(r.allocation).toBe(0);
    expect(r.selection).toBe(0);
    expect(r.interaction).toBe(0);
    expect(r.total).toBe(0);
  });
});
