/**
 * Decimal money-math — TDD tests (written BEFORE implementation).
 *
 * Wraps decimal.js with Korean-specific rounding (반올림 — ROUND_HALF_UP)
 * and KRW currency conventions (integer won, no fractional minor unit).
 */
import { Money, KRW, USD } from "../../../src/portfolio/money/decimal";

describe("Money", () => {
  test("1. precision survives decimal arithmetic (no float drift)", () => {
    const a = Money.of("0.1", KRW);
    const b = Money.of("0.2", KRW);
    expect(a.add(b).toString()).toBe("0");
  });

  test("1b. USD precision survives decimal arithmetic", () => {
    const a = Money.of("0.1", USD);
    const b = Money.of("0.2", USD);
    expect(a.add(b).toString()).toBe("0.30");
  });

  test("2. addition with same currency succeeds", () => {
    const a = Money.of("1000", KRW);
    const b = Money.of("2500", KRW);
    expect(a.add(b).toString()).toBe("3500");
  });

  test("2b. addition with mismatched currency throws", () => {
    const a = Money.of("1000", KRW);
    const b = Money.of("10", USD);
    expect(() => a.add(b)).toThrow(/currency/i);
  });

  test("3. multiplication by a scalar", () => {
    const price = Money.of("73500", KRW);
    const qty = 12;
    expect(price.times(qty).toString()).toBe("882000");
  });

  test("4. division returns rounded value per currency scale (KRW=0dp)", () => {
    const total = Money.of("10000", KRW);
    const shares = 3;
    // 3333.33... → 3333 (ROUND_HALF_UP at scale 0 for KRW)
    expect(total.dividedBy(shares).toString()).toBe("3333");
  });

  test("4b. division for USD (2dp)", () => {
    const total = Money.of("10.00", USD);
    expect(total.dividedBy(3).toString()).toBe("3.33");
  });

  test("5. equality by value AND currency", () => {
    expect(Money.of("100", KRW).equals(Money.of("100", KRW))).toBe(true);
    expect(Money.of("100", KRW).equals(Money.of("100", USD))).toBe(false);
  });
});
