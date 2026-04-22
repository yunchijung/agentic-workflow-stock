/**
 * I-4 §B — CSV → Portfolio round-trip.
 * Samsung broker CSV fixture flows through CsvImporter → Portfolio → computeROI
 * with Money VO preservation (no raw float arithmetic anywhere in the path).
 */
import { CsvImporter } from '../../src/portfolio/import/csvImporter';
import { Portfolio } from '../../src/portfolio/portfolio';
import { computeROI } from '../../src/portfolio/analytics/roi';

const SAMSUNG_CSV = `거래일자,종목코드,종목명,수량,단가,거래구분
2025-01-15,005930,삼성전자,10,72000,매수
2025-02-10,005930,삼성전자,5,75000,매수
2025-03-05,035720,카카오,20,48000,매수
`;

describe('I-4 integration: csv → portfolio → roi', () => {
  test('Samsung broker CSV round-trip preserves Money VO', () => {
    const imp = new CsvImporter({ broker: 'samsung' });
    const trades = imp.parse(SAMSUNG_CSV);
    expect(trades.length).toBe(3);

    const pf = Portfolio.fromTrades(trades);
    expect(pf.holdings.length).toBe(2); // 005930 merged, 035720 distinct

    const samsung = pf.holdings.find(h => h.ticker === '005930')!;
    expect(samsung.quantity).toBe(15);
    // Weighted avg cost basis: (10*72000 + 5*75000) / 15 = 73000 exactly.
    expect(samsung.avgCost.amount).toBe('73000');
    expect(samsung.avgCost.currency).toBe('KRW');

    const roi = computeROI(pf, { priceBook: { '005930': 80000, '035720': 50000 } });
    // Output is Money VO — string amount, no float drift.
    expect(typeof roi.totalROIPct).toBe('number');
    expect(typeof roi.unrealizedPnL.amount).toBe('string');
    expect(roi.unrealizedPnL.currency).toBe('KRW');
  });
});
