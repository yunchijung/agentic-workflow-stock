/**
 * KrxAdapter — TDD tests (BEFORE implementation).
 *
 * KRX has no clean public REST API. We use the KRX Data Marketplace
 * public endpoints (CSV/JSON from data.krx.co.kr) via injectable HttpClient.
 * All data is tier 'delayed-15m' per R-3 §3.1. A Koscom licensed real-time
 * feed is post-MVP (HR-05).
 */
import { KrxAdapter } from "../../../src/portfolio/data/KrxAdapter";
import { KrxApiError } from "../../../src/portfolio/data/types";
import type { HttpClient } from "../../../src/portfolio/data/HttpClient";

function fakeHttp(body: string | object, status = 200): HttpClient {
  const payload = typeof body === "string" ? body : JSON.stringify(body);
  const contentType =
    typeof body === "string" ? "text/csv" : "application/json";
  return {
    async get(): Promise<Response> {
      return new Response(payload, {
        status,
        headers: { "content-type": contentType },
      });
    },
    async post(): Promise<Response> {
      return new Response(payload, {
        status,
        headers: { "content-type": contentType },
      });
    },
  };
}

describe("KrxAdapter", () => {
  test("1. getDelayedQuote parses JSON payload and tags tier", async () => {
    const http = fakeHttp({
      OutBlock_1: [
        {
          ISU_SRT_CD: "005930",
          TDD_OPNPRC: "78,000",
          TDD_HGPRC: "79,500",
          TDD_LWPRC: "77,800",
          TDD_CLSPRC: "79,100",
          ACC_TRDVOL: "12,345,678",
          TRD_DD: "2026/04/22",
        },
      ],
    });
    const krx = new KrxAdapter({ http });
    const price = await krx.getDelayedQuote("005930");
    expect(price.ticker).toBe("005930");
    expect(price.close).toBe(79100);
    expect(price.volume).toBe(12345678);
    expect(price.tier).toBe("delayed-15m");
  });

  test("2. getHistorical parses multi-row response ordered oldest-first", async () => {
    const http = fakeHttp({
      OutBlock_1: [
        { TRD_DD: "2026/04/22", TDD_CLSPRC: "79,100", ISU_SRT_CD: "005930",
          TDD_OPNPRC: "78,000", TDD_HGPRC: "79,500", TDD_LWPRC: "77,800",
          ACC_TRDVOL: "10" },
        { TRD_DD: "2026/04/21", TDD_CLSPRC: "78,500", ISU_SRT_CD: "005930",
          TDD_OPNPRC: "78,100", TDD_HGPRC: "78,900", TDD_LWPRC: "77,900",
          ACC_TRDVOL: "20" },
      ],
    });
    const krx = new KrxAdapter({ http });
    const rows = await krx.getHistorical("005930", {
      from: "2026-04-21",
      to: "2026-04-22",
    });
    expect(rows).toHaveLength(2);
    expect(rows[0].timestamp < rows[1].timestamp).toBe(true);
  });

  test("3. listSectorMembers returns tickers of sector", async () => {
    const http = fakeHttp({
      OutBlock_1: [
        { ISU_SRT_CD: "005930", ISU_ABBRV: "삼성전자" },
        { ISU_SRT_CD: "000660", ISU_ABBRV: "SK하이닉스" },
      ],
    });
    const krx = new KrxAdapter({ http });
    const members = await krx.listSectorMembers("semiconductor");
    expect(members).toEqual(["005930", "000660"]);
  });

  test("4. non-200 response raises KrxApiError", async () => {
    const http = fakeHttp({ msg: "server down" }, 500);
    const krx = new KrxAdapter({ http });
    await expect(krx.getDelayedQuote("005930")).rejects.toBeInstanceOf(
      KrxApiError,
    );
  });

  test("5. empty result yields empty array (not error)", async () => {
    const http = fakeHttp({ OutBlock_1: [] });
    const krx = new KrxAdapter({ http });
    const rows = await krx.getHistorical("999999", {
      from: "2026-04-01",
      to: "2026-04-22",
    });
    expect(rows).toEqual([]);
  });
});
