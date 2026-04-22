/**
 * BrokerAdapter — common broker interface across KIS, Kiwoom, eBest, etc.
 *
 * User-supplied-credential flow (R-3 §4.2 "user uses own API key"): every
 * adapter is instantiated with an HttpClient and accepts user-provided
 * credentials at `connect()` time. Credentials never cross process
 * boundaries in plaintext; envelope-encryption wiring (AWS KMS) is deferred
 * to I-4. Until then, adapters MUST NOT serialize secrets via
 * `toString`/`toJSON` (see KisBrokerAdapter for the pattern).
 */
import type { Position, Transaction, Price } from "./types";

export interface BrokerCredentials {
  appKey: string;
  appSecret: string;
  accountNo: string;
}

export interface DateRangeIso {
  from: string; // YYYY-MM-DD
  to: string;
}

export interface BrokerAdapter {
  /** Issue / refresh the session. Idempotent. */
  connect(creds: BrokerCredentials): Promise<void>;
  getPositions(): Promise<Position[]>;
  getTransactions(range: DateRangeIso): Promise<Transaction[]>;
  getQuote(ticker: string): Promise<Price>;
  disconnect(): Promise<void>;
}
