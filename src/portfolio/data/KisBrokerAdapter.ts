/**
 * KisBrokerAdapter — 한국투자증권 KIS Developers REST.
 *
 * Tests: tests/portfolio/data/KisBrokerAdapter.test.ts (written first).
 *
 * Auth: POST /oauth2/tokenP with grant_type=client_credentials, appkey,
 * appsecret. Returns access_token (Bearer), expires_in (seconds).
 * Positions: GET /uapi/domestic-stock/v1/trading/inquire-balance.
 * Rate: ~20 req/sec; on 429 raise BrokerRateLimitError. On 401 treat as
 * session expired (caller decides to reconnect). This is an implementation
 * SKELETON: request shapes verified against KIS docs but no live HTTP in
 * tests (all via injected HttpClient).
 */
import type { HttpClient } from "./HttpClient";
import type { BrokerAdapter, BrokerCredentials, DateRangeIso } from "./BrokerAdapter";
import {
  BrokerAuthError,
  BrokerRateLimitError,
  BrokerSessionExpiredError,
  type Position,
  type Transaction,
  type Price,
} from "./types";
import { Money, KRW } from "../money/decimal";

const BASE_URL = "https://openapi.koreainvestment.com:9443";
const BROKER = "KIS";
/** Refresh the OAuth token when it has less than this many ms remaining. */
const TOKEN_REFRESH_LEEWAY_MS = 60_000;
/** Fallback delay when 429 response lacks a Retry-After header. */
const DEFAULT_RATE_LIMIT_FALLBACK_MS = 1_000;

interface TokenResponse {
  access_token?: string;
  token_type?: string;
  expires_in?: number;
  error_description?: string;
}

export class KisBrokerAdapter implements BrokerAdapter {
  private readonly http: HttpClient;
  private readonly baseUrl: string;
  // Secrets live in a closure-scoped field never exposed by toString/toJSON.
  private session: { token: string; expiresAt: number; creds: BrokerCredentials } | null = null;

  constructor(opts: { http: HttpClient; baseUrl?: string }) {
    this.http = opts.http;
    this.baseUrl = opts.baseUrl ?? BASE_URL;
  }

  async connect(creds: BrokerCredentials): Promise<void> {
    if (!creds.appKey || !creds.appSecret || !creds.accountNo) {
      throw new BrokerAuthError(BROKER, "missing credentials");
    }
    const res = await this.http.post(`${this.baseUrl}/oauth2/tokenP`, {
      grant_type: "client_credentials",
      appkey: creds.appKey,
      appsecret: creds.appSecret,
    });
    const body = (await res.json()) as TokenResponse;
    if (!res.ok || !body.access_token) {
      throw new BrokerAuthError(BROKER, body.error_description ?? `status=${res.status}`);
    }
    this.session = {
      token: body.access_token,
      expiresAt: Date.now() + (body.expires_in ?? 0) * 1000,
      creds,
    };
  }

  async getPositions(): Promise<Position[]> {
    await this.refreshIfNeeded();
    const { token, creds } = this.requireSession();
    const res = await this.http.get(
      `${this.baseUrl}/uapi/domestic-stock/v1/trading/inquire-balance?CANO=${creds.accountNo.split("-")[0]}&ACNT_PRDT_CD=${creds.accountNo.split("-")[1] ?? ""}&AFHR_FLPR_YN=N&OFL_YN=&INQR_DVSN=02&UNPR_DVSN=01&FUND_STTL_ICLD_YN=N&FNCG_AMT_AUTO_RDPT_YN=N&PRCS_DVSN=00&CTX_AREA_FK100=&CTX_AREA_NK100=`,
      { headers: this.authHeaders(token) },
    );
    this.guardStatus(res);
    const body = (await res.json()) as { output1?: Array<{ pdno: string; hldg_qty: string; pchs_avg_pric: string }> };
    return (body.output1 ?? []).map((r) => ({
      ticker: r.pdno,
      qty: Number(r.hldg_qty),
      avgCost: Money.of(r.pchs_avg_pric, KRW),
      broker: BROKER,
    }));
  }

  async getTransactions(range: DateRangeIso): Promise<Transaction[]> {
    await this.refreshIfNeeded();
    const { token, creds } = this.requireSession();
    const qs = `CANO=${creds.accountNo.split("-")[0]}&ACNT_PRDT_CD=${creds.accountNo.split("-")[1] ?? ""}&INQR_STRT_DT=${range.from.replace(/-/g, "")}&INQR_END_DT=${range.to.replace(/-/g, "")}`;
    const res = await this.http.get(
      `${this.baseUrl}/uapi/domestic-stock/v1/trading/inquire-daily-ccld?${qs}`,
      { headers: this.authHeaders(token) },
    );
    this.guardStatus(res);
    const body = (await res.json()) as {
      output1?: Array<{ trad_dt: string; sll_buy_dvsn_cd: string; pdno: string; ccld_qty: string; pchs_avg_pric: string }>;
    };
    return (body.output1 ?? []).map<Transaction>((r) => ({
      kind: r.sll_buy_dvsn_cd === "01" ? "sell" : "buy",
      ticker: r.pdno,
      qty: Number(r.ccld_qty),
      price: Money.of(r.pchs_avg_pric, KRW),
      tradedAt: `${r.trad_dt.slice(0, 4)}-${r.trad_dt.slice(4, 6)}-${r.trad_dt.slice(6, 8)}T00:00:00+09:00`,
    }));
  }

  async getQuote(ticker: string): Promise<Price> {
    await this.refreshIfNeeded();
    const { token } = this.requireSession();
    const res = await this.http.get(
      `${this.baseUrl}/uapi/domestic-stock/v1/quotations/inquire-price?FID_COND_MRKT_DIV_CODE=J&FID_INPUT_ISCD=${ticker}`,
      { headers: this.authHeaders(token) },
    );
    this.guardStatus(res);
    const body = (await res.json()) as { output?: { stck_prpr: string } };
    const close = Number(body.output?.stck_prpr ?? "0");
    return {
      ticker,
      timestamp: new Date().toISOString(),
      open: close,
      high: close,
      low: close,
      close,
      volume: 0,
      tier: "delayed-15m",
    };
  }

  async disconnect(): Promise<void> {
    this.session = null;
  }

  toJSON(): Record<string, unknown> {
    return { broker: BROKER, connected: this.session !== null };
  }

  private requireSession(): { token: string; creds: BrokerCredentials } {
    if (!this.session) throw new BrokerSessionExpiredError(BROKER);
    return { token: this.session.token, creds: this.session.creds };
  }

  /**
   * Proactive token refresh — if the cached token is within
   * TOKEN_REFRESH_LEEWAY_MS of expiry, re-run `connect` with the stored
   * creds. Prevents mid-call 401s and the extra round-trip that comes with
   * reactive handling.
   */
  private async refreshIfNeeded(): Promise<void> {
    if (!this.session) return; // caller will hit requireSession → explicit SessionExpired
    if (Date.now() < this.session.expiresAt - TOKEN_REFRESH_LEEWAY_MS) return;
    const creds = this.session.creds;
    this.session = null; // force re-issue; connect() will repopulate
    await this.connect(creds);
  }

  private authHeaders(token: string): Record<string, string> {
    return {
      authorization: `Bearer ${token}`,
      appkey: this.session?.creds.appKey ?? "",
      appsecret: this.session?.creds.appSecret ?? "",
    };
  }

  private guardStatus(res: Response): void {
    if (res.status === 401) throw new BrokerSessionExpiredError(BROKER);
    if (res.status === 429) {
      throw new BrokerRateLimitError(BROKER, parseRetryAfterMs(res));
    }
    if (!res.ok) throw new BrokerAuthError(BROKER, `HTTP ${res.status}`);
  }
}

/**
 * Parse a Retry-After header into milliseconds.
 *   - `Retry-After: 30`      → 30_000 ms (delta-seconds)
 *   - `Retry-After: Wed, ...` → ms until that HTTP-date
 *   - missing / malformed    → DEFAULT_RATE_LIMIT_FALLBACK_MS
 * Also tolerates `x-ratelimit-reset` (KIS occasionally uses this vendor header).
 */
function parseRetryAfterMs(res: Response): number {
  const raw =
    res.headers.get("retry-after") ??
    res.headers.get("x-ratelimit-reset") ??
    null;
  if (!raw) return DEFAULT_RATE_LIMIT_FALLBACK_MS;
  const asNum = Number(raw);
  if (Number.isFinite(asNum) && asNum > 0) return Math.round(asNum * 1000);
  const asDate = Date.parse(raw);
  if (Number.isFinite(asDate)) {
    const delta = asDate - Date.now();
    return delta > 0 ? delta : DEFAULT_RATE_LIMIT_FALLBACK_MS;
  }
  return DEFAULT_RATE_LIMIT_FALLBACK_MS;
}
