/**
 * I-4 §B — Data → Analytics integration.
 * Confirms StockDataRepository (I-2B) output shape is accepted by
 * computePerformance (I-3) without adapter code — i.e., contracts align.
 */
import { StockDataRepository } from '../../src/portfolio/data/stockDataRepository';
import { computePerformance } from '../../src/portfolio/analytics/performance';

describe('I-4 integration: data → analytics', () => {
  test('getAllStocks() feeds computePerformance end-to-end', async () => {
    const repo = new StockDataRepository({ source: 'memory' });
    const stocks = await repo.getAllStocks();
    expect(stocks.length).toBeGreaterThan(0);

    const perf = computePerformance({
      holdings: stocks.map(s => ({
        ticker: s.ticker,
        quantity: 10,
        costBasis: s.lastClose,
        currency: 'KRW',
      })),
      asOf: new Date('2026-04-21'),
    });

    // Structured output contract (I-3 §4).
    expect(perf).toMatchObject({
      totalValue:   expect.objectContaining({ amount: expect.any(String), currency: 'KRW' }),
      totalReturn:  expect.objectContaining({ amount: expect.any(String) }),
      returnRatePct: expect.any(Number),
      perHolding:   expect.any(Array),
    });
    expect(perf.perHolding.length).toBe(stocks.length);
    // Money VO invariant: string-based amount, never a raw JS number.
    expect(typeof perf.totalValue.amount).toBe('string');
  });
});
