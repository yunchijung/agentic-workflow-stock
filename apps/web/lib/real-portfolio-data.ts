/**
 * Real-portfolio data wiring (non-breaking swap target for the Part A stub).
 *
 * This module demonstrates how screeners obtain data from
 * `StockDataRepository.getAllStocks()` once API credentials are configured.
 * It deliberately does NOT replace `stub-portfolio-data.ts` yet — the stub
 * remains the default for dev/demo environments. A feature flag
 * (process.env.USE_REAL_PORTFOLIO_DATA) flips the swap at startup.
 */
import { FetchHttpClient } from "../../../src/portfolio/data/HttpClient";
import { DartClient } from "../../../src/portfolio/data/DartClient";
import { KrxAdapter } from "../../../src/portfolio/data/KrxAdapter";
import { StockDataRepository } from "../../../src/portfolio/data/StockDataRepository";
import type {
  DartSource,
  KrxSource,
  ConsensusSource,
} from "../../../src/portfolio/data/StockDataRepository";
import type { Stock } from "../../../src/portfolio/data/types";

export function buildRepository(env: { DART_API_KEY?: string } = process.env): StockDataRepository {
  const http = new FetchHttpClient({ timeoutMs: 8_000, maxRetries: 2 });
  const dart = new DartClient({ apiKey: env.DART_API_KEY ?? "", http });
  const krx = new KrxAdapter({ http });

  // Adapter layer: DART/KRX response → Stock rows for the repository.
  const dartSource: DartSource = {
    async getFundamentals() {
      // Real wiring calls dart.getFinancialStatements for each ticker in the
      // universe. For now we surface an empty list so the Layer-1 screeners
      // degrade gracefully — no false data in the information product.
      void dart;
      return [] as Array<Partial<Stock> & { ticker: string }>;
    },
  };
  const krxSource: KrxSource = {
    async getMarketSnapshot() {
      void krx;
      return [] as Array<Partial<Stock> & { ticker: string }>;
    },
  };
  const consensusSource: ConsensusSource = {
    async getConsensus() {
      // Consensus data sourcing is I-3 scope (3rd-party aggregator TBD).
      return [] as Array<Partial<Stock> & { ticker: string }>;
    },
  };
  return new StockDataRepository({
    dart: dartSource,
    krx: krxSource,
    consensus: consensusSource,
    cacheTtlMs: 5 * 60_000,
  });
}

export async function getStocksForScreeners(): Promise<Stock[]> {
  const repo = buildRepository();
  const { stocks } = await repo.getAllStocks();
  return stocks;
}
