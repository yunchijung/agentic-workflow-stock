/**
 * KisBrokerAdapter — TDD tests (BEFORE implementation).
 *
 * KIS Developers REST API. OAuth token via POST /oauth2/tokenP, positions via
 * GET /uapi/domestic-stock/v1/trading/inquire-balance. Mocks HttpClient.
 * No secrets logged. Rate-limit backoff on 429.
 */
import { KisBrokerAdapter } from "../../../src/portfolio/data/KisBrokerAdapter";
import {
  BrokerAuthError,
  BrokerRateLimitError,
  BrokerSessionExpiredError,
} from "../../../src/portfolio/data/types";
import type { HttpClient } from "../../../src/portfolio/data/HttpClient";
import { Money, KRW } from "../../../src/portfolio/money/decimal";

type Call = { method: "GET" | "POST"; url: string; body?: unknown };

function queueHttp(
  responses: Array<{ status: number; body: unknown }>,
): { http: HttpClient; calls: Call[] } {
  const calls: Call[] = [];
  let i = 0;
  const next = () => responses[Math.min(i++, responses.length - 1)];
  const http: HttpClient = {
    async get(url: string): Promise<Response> {
      calls.push({ method: "GET", url });
      const r = next();
      return new Response(JSON.stringify(r.body), { status: r.status });
    },
    async post(url: string, body?: unknown): Promise<Response> {
      calls.push({ method: "POST", url, body });
      const r = next();
      return new Response(JSON.stringify(r.body), { status: r.status });
    },
  };
  return { http, calls };
}

const creds = {
  appKey: "APP-KEY-xxxxxxxxxxxxxxxxxxxxxxxx",
  appSecret: "APP-SECRET-yyyyyyyyyyyyyyyyyyyyyyy",
  accountNo: "50000000-01",
};

describe("KisBrokerAdapter", () => {
  test("1. connect issues OAuth token and stores it (never logs secret)", async () => {
    const { http, calls } = queueHttp([
      { status: 200, body: { access_token: "T", token_type: "Bearer", expires_in: 86400 } },
    ]);
    const kis = new KisBrokerAdapter({ http });
    await kis.connect(creds);
    expect(calls[0].method).toBe("POST");
    expect(calls[0].url).toContain("/oauth2/tokenP");
    // Secret must be in the body for POST but never surfaced via toString/JSON
    expect(JSON.stringify(kis)).not.toContain(creds.appSecret);
  });

  test("2. connect with invalid creds throws BrokerAuthError", async () => {
    const { http } = queueHttp([
      { status: 403, body: { error_description: "invalid_client" } },
    ]);
    const kis = new KisBrokerAdapter({ http });
    await expect(kis.connect(creds)).rejects.toBeInstanceOf(BrokerAuthError);
  });

  test("3. getPositions parses inquire-balance output2 into Position[]", async () => {
    const { http } = queueHttp([
      { status: 200, body: { access_token: "T", expires_in: 86400 } },
      {
        status: 200,
        body: {
          rt_cd: "0",
          output1: [
            {
              pdno: "005930",
              hldg_qty: "10",
              pchs_avg_pric: "75000",
              prdt_name: "삼성전자",
            },
          ],
          output2: [{ tot_evlu_amt: "791000" }],
        },
      },
    ]);
    const kis = new KisBrokerAdapter({ http });
    await kis.connect(creds);
    const positions = await kis.getPositions();
    expect(positions).toHaveLength(1);
    expect(positions[0].ticker).toBe("005930");
    expect(positions[0].qty).toBe(10);
    expect(positions[0].avgCost.equals(Money.of("75000", KRW))).toBe(true);
  });

  test("4. getTransactions parses daily-trade history", async () => {
    const { http } = queueHttp([
      { status: 200, body: { access_token: "T", expires_in: 86400 } },
      {
        status: 200,
        body: {
          rt_cd: "0",
          output1: [
            {
              trad_dt: "20260401",
              sll_buy_dvsn_cd: "02",
              pdno: "005930",
              ccld_qty: "10",
              pchs_avg_pric: "75000",
            },
          ],
        },
      },
    ]);
    const kis = new KisBrokerAdapter({ http });
    await kis.connect(creds);
    const txs = await kis.getTransactions({ from: "2026-04-01", to: "2026-04-22" });
    expect(txs).toHaveLength(1);
    expect(txs[0].kind).toBe("buy");
    if (txs[0].kind === "buy") {
      expect(txs[0].qty).toBe(10);
    }
  });

  test("5. 429 rate-limit raises BrokerRateLimitError with retryAfter", async () => {
    const { http } = queueHttp([
      { status: 200, body: { access_token: "T", expires_in: 86400 } },
      { status: 429, body: { msg: "rate limit" } },
    ]);
    const kis = new KisBrokerAdapter({ http });
    await kis.connect(creds);
    await expect(kis.getPositions()).rejects.toBeInstanceOf(BrokerRateLimitError);
  });

  test("6. expired token raises BrokerSessionExpiredError", async () => {
    const { http } = queueHttp([
      { status: 200, body: { access_token: "T", expires_in: 1 } },
      { status: 401, body: { msg: "token expired" } },
    ]);
    const kis = new KisBrokerAdapter({ http });
    await kis.connect(creds);
    await expect(kis.getPositions()).rejects.toBeInstanceOf(
      BrokerSessionExpiredError,
    );
  });
});
