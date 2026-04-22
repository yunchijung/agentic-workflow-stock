/**
 * StockDataRepository — TDD tests (BEFORE implementation).
 *
 * Orchestrator that composes DART (fundamentals) + KRX (prices) + consensus
 * (stub) into the Stock[] consumed by screeners. Supports:
 *   - in-memory cache with TTL
 *   - partial failures: return what we have, flag missing sources in meta
 */
import { StockDataRepository } from "../../../src/portfolio/data/StockDataRepository";
import type { DartSource, KrxSource, ConsensusSource } from "../../../src/portfolio/data/StockDataRepository";

function dartOk(): DartSource {
  return {
    async getFundamentals() {
      return [
        { ticker: "005930", per: 12.3, pbr: 1.1, roe: 9.5, dividendYield: 2.1, debtEquity: 0.35, marketCap: 4.2e14 },
      ];
    },
  };
}
function dartFail(): DartSource {
  return {
    async getFundamentals() {
      throw new Error("DART down");
    },
  };
}
function krxOk(): KrxSource {
  return {
    async getMarketSnapshot() {
      return [
        { ticker: "005930", priceChange52w: -0.1, volatility12m: 0.25 },
      ];
    },
  };
}
function krxFail(): KrxSource {
  return {
    async getMarketSnapshot() {
      throw new Error("KRX down");
    },
  };
}
function consensusOk(): ConsensusSource {
  return {
    async getConsensus() {
      return [{ ticker: "005930", consensusUpsidePct: 15, consensusRevisionTrend: "upward" as const }];
    },
  };
}

describe("StockDataRepository", () => {
  test("1. all sources ok → merged Stock[] + dataFreshness=fresh", async () => {
    const repo = new StockDataRepository({
      dart: dartOk(),
      krx: krxOk(),
      consensus: consensusOk(),
      cacheTtlMs: 1000,
    });
    const { stocks, meta } = await repo.getAllStocks();
    expect(stocks).toHaveLength(1);
    expect(stocks[0].ticker).toBe("005930");
    expect(stocks[0].per).toBe(12.3);
    expect(stocks[0].priceChange52w).toBe(-0.1);
    expect(stocks[0].consensusUpsidePct).toBe(15);
    expect(meta.dataFreshness).toBe("fresh");
    expect(meta.missingSources).toEqual([]);
  });

  test("2. DART fails → return partial data, missingSources includes 'dart'", async () => {
    const repo = new StockDataRepository({
      dart: dartFail(),
      krx: krxOk(),
      consensus: consensusOk(),
      cacheTtlMs: 1000,
    });
    const { stocks, meta } = await repo.getAllStocks();
    expect(stocks).toHaveLength(1);
    expect(stocks[0].per).toBeUndefined();
    expect(stocks[0].priceChange52w).toBe(-0.1);
    expect(meta.missingSources).toContain("dart");
    expect(meta.dataFreshness).toBe("partial");
  });

  test("3. KRX fails → fundamentals still returned", async () => {
    const repo = new StockDataRepository({
      dart: dartOk(),
      krx: krxFail(),
      consensus: consensusOk(),
      cacheTtlMs: 1000,
    });
    const { stocks, meta } = await repo.getAllStocks();
    expect(stocks[0].per).toBe(12.3);
    expect(meta.missingSources).toContain("krx");
  });

  test("4. second call within TTL returns cached value (no upstream call)", async () => {
    let calls = 0;
    const dart: DartSource = {
      async getFundamentals() {
        calls += 1;
        return [{ ticker: "005930", per: 12.3 }];
      },
    };
    const repo = new StockDataRepository({
      dart,
      krx: krxOk(),
      consensus: consensusOk(),
      cacheTtlMs: 10_000,
    });
    await repo.getAllStocks();
    await repo.getAllStocks();
    expect(calls).toBe(1);
  });

  test("5. cache miss after TTL expiry re-fetches", async () => {
    let calls = 0;
    const dart: DartSource = {
      async getFundamentals() {
        calls += 1;
        return [{ ticker: "005930", per: 12.3 }];
      },
    };
    const repo = new StockDataRepository({
      dart,
      krx: krxOk(),
      consensus: consensusOk(),
      cacheTtlMs: 1,
    });
    await repo.getAllStocks();
    await new Promise((r) => setTimeout(r, 5));
    await repo.getAllStocks();
    expect(calls).toBe(2);
  });
});
