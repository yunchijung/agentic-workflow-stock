/**
 * StockDataRepository — composes DART + KRX + consensus into Stock[].
 *
 * Tests: tests/portfolio/data/StockDataRepository.test.ts (written first).
 *
 * Partial failure semantics: if one source throws, we log the failure in
 * `meta.missingSources`, downgrade `dataFreshness` to 'partial', and return
 * whatever the other sources produced. Screeners still operate — they tolerate
 * missing fields per `src/portfolio/screeners/types.ts` (all fields optional).
 *
 * Caching: simple in-memory Map keyed on 'all' with monotonic TTL. Redis
 * wiring is I-4 scope; this module exposes a `clearCache()` hook for tests.
 */
import type { Stock } from "./types";

export interface DartSource {
  getFundamentals(): Promise<Array<Partial<Stock> & { ticker: string }>>;
}
export interface KrxSource {
  getMarketSnapshot(): Promise<Array<Partial<Stock> & { ticker: string }>>;
}
export interface ConsensusSource {
  getConsensus(): Promise<Array<Partial<Stock> & { ticker: string }>>;
}

export type SourceName = "dart" | "krx" | "consensus";

export interface RepoMeta {
  dataFreshness: "fresh" | "partial" | "stale";
  missingSources: SourceName[];
  fetchedAt: number;
}

export interface RepoResult {
  stocks: Stock[];
  meta: RepoMeta;
}

export interface StockDataRepositoryOptions {
  dart: DartSource;
  krx: KrxSource;
  consensus: ConsensusSource;
  cacheTtlMs?: number;
}

export class StockDataRepository {
  private readonly dart: DartSource;
  private readonly krx: KrxSource;
  private readonly consensus: ConsensusSource;
  private readonly ttl: number;
  private cache: { at: number; value: RepoResult } | null = null;

  constructor(opts: StockDataRepositoryOptions) {
    this.dart = opts.dart;
    this.krx = opts.krx;
    this.consensus = opts.consensus;
    this.ttl = opts.cacheTtlMs ?? 60_000;
  }

  async getAllStocks(): Promise<RepoResult> {
    if (this.cache && Date.now() - this.cache.at < this.ttl) {
      return this.cache.value;
    }
    const [dartRes, krxRes, consRes] = await Promise.allSettled([
      this.dart.getFundamentals(),
      this.krx.getMarketSnapshot(),
      this.consensus.getConsensus(),
    ]);
    const missing: SourceName[] = [];
    const byTicker = new Map<string, Stock>();
    this.merge(byTicker, dartRes, "dart", missing);
    this.merge(byTicker, krxRes, "krx", missing);
    this.merge(byTicker, consRes, "consensus", missing);
    const result: RepoResult = {
      stocks: Array.from(byTicker.values()),
      meta: {
        dataFreshness: missing.length === 0 ? "fresh" : "partial",
        missingSources: missing,
        fetchedAt: Date.now(),
      },
    };
    this.cache = { at: Date.now(), value: result };
    return result;
  }

  clearCache(): void {
    this.cache = null;
  }

  private merge(
    acc: Map<string, Stock>,
    res: PromiseSettledResult<Array<Partial<Stock> & { ticker: string }>>,
    name: SourceName,
    missing: SourceName[],
  ): void {
    if (res.status === "rejected") {
      missing.push(name);
      return;
    }
    for (const row of res.value) {
      const existing = acc.get(row.ticker);
      acc.set(row.ticker, { ...(existing ?? { ticker: row.ticker }), ...row });
    }
  }
}
