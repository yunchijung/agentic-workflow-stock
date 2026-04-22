/**
 * Money — decimal.js wrapper with currency-aware rounding.
 *
 * Tests: tests/portfolio/money/decimal.test.ts (written first).
 *
 * Why this exists (R-2 §8.2 Risk #9 / P-1 Sprint 1 risk):
 *   Raw IEEE-754 float arithmetic silently drifts
 *   (e.g. 0.1 + 0.2 = 0.30000000000000004).
 *   For KRW portfolio values this compounds across thousands of
 *   transactions and breaks reconciliation. ESLint rule
 *   `no-raw-money-math` (see .eslintrc.js) blocks raw `number`
 *   arithmetic on fields typed as monetary.
 *
 * Korean conventions applied:
 *   - KRW: integer won only (scale = 0), 반올림 (ROUND_HALF_UP)
 *     per 한국회계기준 / K-IFRS rounding on presentation.
 *   - USD: 2 decimal places (standard cent), ROUND_HALF_UP.
 */
import Decimal from "decimal.js";

Decimal.set({ rounding: Decimal.ROUND_HALF_UP, precision: 34 });

export type Currency = "KRW" | "USD";
export const KRW: Currency = "KRW";
export const USD: Currency = "USD";

const CURRENCY_SCALE: Record<Currency, number> = {
  KRW: 0,
  USD: 2,
};

export class CurrencyMismatchError extends Error {
  constructor(a: Currency, b: Currency) {
    super(`Currency mismatch: ${a} vs ${b}`);
    this.name = "CurrencyMismatchError";
  }
}

export class Money {
  private constructor(
    private readonly amount: Decimal,
    public readonly currency: Currency,
  ) {}

  static of(value: string | number, currency: Currency): Money {
    const scale = CURRENCY_SCALE[currency];
    const d = new Decimal(value).toDecimalPlaces(
      scale,
      Decimal.ROUND_HALF_UP,
    );
    return new Money(d, currency);
  }

  private requireSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new CurrencyMismatchError(this.currency, other.currency);
    }
  }

  add(other: Money): Money {
    this.requireSameCurrency(other);
    const sum = this.amount.plus(other.amount);
    return new Money(
      sum.toDecimalPlaces(
        CURRENCY_SCALE[this.currency],
        Decimal.ROUND_HALF_UP,
      ),
      this.currency,
    );
  }

  minus(other: Money): Money {
    this.requireSameCurrency(other);
    const diff = this.amount.minus(other.amount);
    return new Money(
      diff.toDecimalPlaces(
        CURRENCY_SCALE[this.currency],
        Decimal.ROUND_HALF_UP,
      ),
      this.currency,
    );
  }

  times(scalar: number | string): Money {
    const product = this.amount.times(new Decimal(scalar));
    return new Money(
      product.toDecimalPlaces(
        CURRENCY_SCALE[this.currency],
        Decimal.ROUND_HALF_UP,
      ),
      this.currency,
    );
  }

  dividedBy(scalar: number | string): Money {
    const quotient = this.amount.dividedBy(new Decimal(scalar));
    return new Money(
      quotient.toDecimalPlaces(
        CURRENCY_SCALE[this.currency],
        Decimal.ROUND_HALF_UP,
      ),
      this.currency,
    );
  }

  equals(other: Money): boolean {
    return (
      this.currency === other.currency && this.amount.equals(other.amount)
    );
  }

  toString(): string {
    return this.amount.toFixed(CURRENCY_SCALE[this.currency]);
  }

  toJSON(): { amount: string; currency: Currency } {
    return { amount: this.toString(), currency: this.currency };
  }
}
