/**
 * DartClient — TDD tests (BEFORE implementation).
 *
 * OpenDART REST API client. Mocks HttpClient so no network is touched.
 * Reference: https://opendart.fss.or.kr/guide/ — error codes 000 ok, 010 key
 * unregistered, 011 key misuse, 012 IP not allowed, 013 no data, 020 quota
 * exceeded, 100 field missing, 800 system error, 900 unknown.
 */
import { DartClient } from "../../../src/portfolio/data/DartClient";
import { DartApiError } from "../../../src/portfolio/data/types";
import type { HttpClient } from "../../../src/portfolio/data/HttpClient";

function mockHttp(
  responder: (url: string) => { status: number; body: unknown },
): { http: HttpClient; urls: string[] } {
  const urls: string[] = [];
  const http: HttpClient = {
    async get(url: string): Promise<Response> {
      urls.push(url);
      const r = responder(url);
      return new Response(JSON.stringify(r.body), {
        status: r.status,
        headers: { "content-type": "application/json" },
      });
    },
    async post(): Promise<Response> {
      throw new Error("DART uses GET only");
    },
  };
  return { http, urls };
}

describe("DartClient", () => {
  test("1. missing api key throws at construction", () => {
    expect(
      () => new DartClient({ apiKey: "", http: mockHttp(() => ({ status: 200, body: {} })).http }),
    ).toThrow(/apiKey/);
  });

  test("2. searchDisclosures builds correct URL + parses list", async () => {
    const { http, urls } = mockHttp(() => ({
      status: 200,
      body: {
        status: "000",
        message: "정상",
        page_no: 1,
        page_count: 10,
        total_count: 1,
        total_page: 1,
        list: [
          {
            rcept_no: "20260301000123",
            corp_code: "00126380",
            corp_name: "삼성전자",
            report_nm: "분기보고서",
            rcept_dt: "20260301",
          },
        ],
      },
    }));
    const client = new DartClient({ apiKey: "K" + "x".repeat(39), http });
    const list = await client.searchDisclosures("00126380", {
      bgn_de: "20260101",
      end_de: "20260401",
    });
    expect(urls[0]).toContain("https://opendart.fss.or.kr/api/list.json");
    expect(urls[0]).toContain("corp_code=00126380");
    expect(urls[0]).toContain("bgn_de=20260101");
    expect(urls[0]).toContain("end_de=20260401");
    expect(list).toHaveLength(1);
    expect(list[0].rcept_no).toBe("20260301000123");
    expect(list[0].filing_date).toBe("2026-03-01");
  });

  test("3. status 020 (quota exceeded) maps to DartApiError", async () => {
    const { http } = mockHttp(() => ({
      status: 200,
      body: { status: "020", message: "사용한도 초과" },
    }));
    const client = new DartClient({ apiKey: "K" + "x".repeat(39), http });
    await expect(
      client.searchDisclosures("00126380", { bgn_de: "20260101", end_de: "20260401" }),
    ).rejects.toBeInstanceOf(DartApiError);
  });

  test("4. status 013 (no data) returns empty list, not error", async () => {
    const { http } = mockHttp(() => ({
      status: 200,
      body: { status: "013", message: "조회된 데이타가 없습니다" },
    }));
    const client = new DartClient({ apiKey: "K" + "x".repeat(39), http });
    const list = await client.searchDisclosures("00126380", {
      bgn_de: "20260101",
      end_de: "20260401",
    });
    expect(list).toEqual([]);
  });

  test("5. getFinancialStatements maps reportType to reprt_code", async () => {
    const { http, urls } = mockHttp(() => ({
      status: 200,
      body: {
        status: "000",
        list: [
          { account_nm: "매출액", thstrm_amount: "123456", fs_div: "CFS" },
        ],
      },
    }));
    const client = new DartClient({ apiKey: "K" + "x".repeat(39), http });
    await client.getFinancialStatements("00126380", 2025, "annual");
    expect(urls[0]).toContain("fnlttSinglAcnt.json");
    expect(urls[0]).toContain("reprt_code=11011");
    expect(urls[0]).toContain("bsns_year=2025");
  });

  test("6. rate limiter gates requests (token bucket capacity 2 for test)", async () => {
    const { http } = mockHttp(() => ({
      status: 200,
      body: { status: "013", message: "no data" },
    }));
    const client = new DartClient({
      apiKey: "K" + "x".repeat(39),
      http,
      rateLimit: { capacity: 2, refillPerSec: 10 },
    });
    const start = Date.now();
    await Promise.all([
      client.searchDisclosures("c", { bgn_de: "20260101", end_de: "20260401" }),
      client.searchDisclosures("c", { bgn_de: "20260101", end_de: "20260401" }),
      client.searchDisclosures("c", { bgn_de: "20260101", end_de: "20260401" }),
    ]);
    // 3 calls, capacity 2 @ 10/sec → 3rd waits ~100ms
    expect(Date.now() - start).toBeGreaterThanOrEqual(50);
  });
});
