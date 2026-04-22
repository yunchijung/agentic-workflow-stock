/**
 * Shared data types — TDD tests (written BEFORE implementation).
 *
 * Validates structural compatibility between data-layer `Stock` and
 * `src/portfolio/screeners/types.ts` `Stock` (ADR-056 Layer-1 posture).
 */
import {
  ApiError,
  DartApiError,
  BrokerAuthError,
  BrokerRateLimitError,
  BrokerSessionExpiredError,
  KrxApiError,
  toScreenerStock,
} from "../../../src/portfolio/data/types";
import type {
  Stock,
  Position,
  Transaction,
  Disclosure,
  Price,
} from "../../../src/portfolio/data/types";
import type { Stock as ScreenerStock } from "../../../src/portfolio/screeners/types";
import { Money, KRW } from "../../../src/portfolio/money/decimal";

describe("data/types", () => {
  test("1. Stock is assignable to screeners' Stock (structural bridge)", () => {
    const s: Stock = {
      ticker: "005930",
      name: "Samsung Electronics",
      sector: "semiconductor",
      per: 12.3,
      pbr: 1.1,
      roe: 9.5,
      dividendYield: 2.1,
      debtEquity: 0.35,
      marketCap: 420_000_000_000_000,
      listingDate: "1975-06-11",
      currency: "KRW",
    };
    const screener: ScreenerStock = toScreenerStock(s);
    expect(screener.ticker).toBe("005930");
    expect(screener.per).toBe(12.3);
  });

  test("2. Position carries Money avgCost (no raw float)", () => {
    const p: Position = {
      ticker: "005930",
      qty: 10,
      avgCost: Money.of("75000", KRW),
      broker: "KIS",
    };
    expect(p.avgCost.toString()).toBe("75000");
    expect(p.broker).toBe("KIS");
  });

  test("3. Transaction discriminant covers buy/sell/dividend", () => {
    const t1: Transaction = {
      kind: "buy",
      ticker: "005930",
      qty: 10,
      price: Money.of("75000", KRW),
      tradedAt: "2026-04-01T09:01:00+09:00",
    };
    const t2: Transaction = {
      kind: "dividend",
      ticker: "005930",
      amount: Money.of("5000", KRW),
      tradedAt: "2026-04-15T00:00:00+09:00",
    };
    expect(t1.kind).toBe("buy");
    expect(t2.kind).toBe("dividend");
  });

  test("4. Disclosure/Price shape matches DART/KRX field names", () => {
    const d: Disclosure = {
      rcept_no: "20260301000123",
      corp_code: "00126380",
      corp_name: "삼성전자",
      report_nm: "분기보고서",
      filing_date: "2026-03-01",
      report_type: "quarterly",
    };
    const q: Price = {
      ticker: "005930",
      timestamp: "2026-04-22T15:30:00+09:00",
      open: 78_000,
      high: 79_500,
      low: 77_800,
      close: 79_100,
      volume: 12_345_678,
      tier: "delayed-15m",
    };
    expect(d.rcept_no.length).toBe(14);
    expect(q.tier).toBe("delayed-15m");
  });

  test("5. ApiError subclasses preserve name + are instanceof ApiError", () => {
    const e1 = new DartApiError("020", "Invalid key");
    const e2 = new BrokerAuthError("KIS", "token rejected");
    const e3 = new BrokerRateLimitError("KIS", 500);
    const e4 = new BrokerSessionExpiredError("KIS");
    const e5 = new KrxApiError("parse failed");
    for (const e of [e1, e2, e3, e4, e5]) {
      expect(e).toBeInstanceOf(ApiError);
    }
    expect(e1.code).toBe("020");
    expect(e3.retryAfterMs).toBe(500);
  });
});
