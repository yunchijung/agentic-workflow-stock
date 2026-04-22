/**
 * KrxAdapter — KRX Data Marketplace (data.krx.co.kr) delayed-15m tier.
 *
 * Tests: tests/portfolio/data/KrxAdapter.test.ts (written first).
 *
 * KRX does not expose a clean developer REST API. The public Marketplace
 * exposes JSON endpoints under `/comm/bldAttendant/getJsonData.cmd`
 * (POSTed form params). All data returned here carries `tier: 'delayed-15m'`
 * per R-3 §3.1. Real-time tier requires a licensed Koscom feed — HR-05,
 * post-MVP. This adapter is intentionally a thin wrapper: response shape
 * and endpoints may change; the tests lock the internal transform contract.
 */
import type { HttpClient } from "./HttpClient";
import { KrxApiError, type Price } from "./types";

export interface KrxAdapterOptions {
  http: HttpClient;
  baseUrl?: string;
}

interface KrxRow {
  ISU_SRT_CD?: string;
  ISU_ABBRV?: string;
  TRD_DD?: string;
  TDD_OPNPRC?: string;
  TDD_HGPRC?: string;
  TDD_LWPRC?: string;
  TDD_CLSPRC?: string;
  ACC_TRDVOL?: string;
}

interface KrxEnvelope {
  OutBlock_1?: KrxRow[];
}

export class KrxAdapter {
  private readonly http: HttpClient;
  private readonly baseUrl: string;

  constructor(opts: KrxAdapterOptions) {
    this.http = opts.http;
    this.baseUrl = opts.baseUrl ?? "https://data.krx.co.kr/comm/bldAttendant";
  }

  async getDelayedQuote(ticker: string): Promise<Price> {
    const body = await this.fetchJson(
      `${this.baseUrl}/getJsonData.cmd?bld=dbms/MDC/STAT/standard/MDCSTAT01501&isuCd=${ticker}`,
    );
    const row = body.OutBlock_1?.[0];
    if (!row) throw new KrxApiError(`no quote for ${ticker}`);
    return this.toPrice(row, ticker);
  }

  async getHistorical(
    ticker: string,
    range: { from: string; to: string },
  ): Promise<Price[]> {
    const body = await this.fetchJson(
      `${this.baseUrl}/getJsonData.cmd?bld=dbms/MDC/STAT/standard/MDCSTAT01701` +
        `&isuCd=${ticker}&strtDd=${range.from.replace(/-/g, "")}` +
        `&endDd=${range.to.replace(/-/g, "")}`,
    );
    const rows = body.OutBlock_1 ?? [];
    return rows
      .map((r) => this.toPrice(r, ticker))
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }

  async listSectorMembers(sectorCode: string): Promise<string[]> {
    const body = await this.fetchJson(
      `${this.baseUrl}/getJsonData.cmd?bld=dbms/MDC/STAT/standard/MDCSTAT03901&idxIndMidclssCd=${sectorCode}`,
    );
    return (body.OutBlock_1 ?? []).flatMap((r) => (r.ISU_SRT_CD ? [r.ISU_SRT_CD] : []));
  }

  private async fetchJson(url: string): Promise<KrxEnvelope> {
    const res = await this.http.get(url);
    if (!res.ok) throw new KrxApiError(`HTTP ${res.status}`);
    try {
      return (await res.json()) as KrxEnvelope;
    } catch (err) {
      throw new KrxApiError(`parse failed: ${String(err)}`);
    }
  }

  private toPrice(row: KrxRow, ticker: string): Price {
    return {
      ticker: row.ISU_SRT_CD ?? ticker,
      timestamp: this.krxDateToIso(row.TRD_DD ?? ""),
      open: this.num(row.TDD_OPNPRC),
      high: this.num(row.TDD_HGPRC),
      low: this.num(row.TDD_LWPRC),
      close: this.num(row.TDD_CLSPRC),
      volume: this.num(row.ACC_TRDVOL),
      tier: "delayed-15m",
    };
  }

  private num(v: string | undefined): number {
    if (!v) return 0;
    const n = Number(v.replace(/,/g, ""));
    return Number.isFinite(n) ? n : 0;
  }

  private krxDateToIso(v: string): string {
    // "2026/04/22" → "2026-04-22T15:30:00+09:00" (KRX close)
    const m = v.match(/^(\d{4})[/-](\d{2})[/-](\d{2})/);
    if (!m) return v;
    return `${m[1]}-${m[2]}-${m[3]}T15:30:00+09:00`;
  }
}
