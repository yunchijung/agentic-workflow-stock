/**
 * DartClient — OpenDART REST API (https://opendart.fss.or.kr/api/*).
 *
 * Tests: tests/portfolio/data/DartClient.test.ts (written first).
 *
 * Quota: OpenDART historically allows ~20,000 requests/day/key (R-3 §3.2).
 * We enforce a token bucket to avoid quota exhaustion. Error code catalog
 * per OpenDART guide: 000 ok, 010 unregistered, 011 misuse, 012 ip-deny,
 * 013 no-data, 020 quota exceeded, 100 field missing, 800 system, 900 unknown.
 */
import type { HttpClient } from "./HttpClient";
import { DartApiError, type Disclosure } from "./types";

export interface DateRange {
  bgn_de: string; // YYYYMMDD
  end_de: string;
}
export type DartReportType = "annual" | "q1" | "half" | "q3";

const REPORT_CODE: Record<DartReportType, string> = {
  q1: "11013",
  half: "11012",
  q3: "11014",
  annual: "11011",
};

export interface DartClientOptions {
  apiKey: string;
  http: HttpClient;
  baseUrl?: string;
  rateLimit?: { capacity: number; refillPerSec: number };
}

interface DartListResponse {
  status: string;
  message?: string;
  list?: Array<{
    rcept_no: string;
    corp_code: string;
    corp_name: string;
    report_nm: string;
    rcept_dt: string;
  }>;
}

export class DartClient {
  private readonly apiKey: string;
  private readonly http: HttpClient;
  private readonly baseUrl: string;
  private readonly bucket: TokenBucket;

  constructor(opts: DartClientOptions) {
    if (!opts.apiKey || opts.apiKey.length < 10) {
      throw new Error("DartClient requires a non-empty apiKey");
    }
    this.apiKey = opts.apiKey;
    this.http = opts.http;
    this.baseUrl = opts.baseUrl ?? "https://opendart.fss.or.kr/api";
    this.bucket = new TokenBucket(
      opts.rateLimit?.capacity ?? 5,
      opts.rateLimit?.refillPerSec ?? 5,
    );
  }

  async searchDisclosures(corp_code: string, range: DateRange): Promise<Disclosure[]> {
    const url = this.buildUrl("list.json", {
      corp_code,
      bgn_de: range.bgn_de,
      end_de: range.end_de,
      page_count: "100",
    });
    const body = await this.request<DartListResponse>(url);
    if (body.status === "013") return [];
    this.guardStatus(body.status, body.message);
    return (body.list ?? []).map((r) => ({
      rcept_no: r.rcept_no,
      corp_code: r.corp_code,
      corp_name: r.corp_name,
      report_nm: r.report_nm,
      filing_date: this.formatDate(r.rcept_dt),
      report_type: this.classifyReport(r.report_nm),
    }));
  }

  async getFinancialStatements(
    corp_code: string,
    bsns_year: number,
    reportType: DartReportType,
  ): Promise<Array<Record<string, string>>> {
    const url = this.buildUrl("fnlttSinglAcnt.json", {
      corp_code,
      bsns_year: String(bsns_year),
      reprt_code: REPORT_CODE[reportType],
    });
    const body = await this.request<{ status: string; message?: string; list?: Array<Record<string, string>> }>(url);
    if (body.status === "013") return [];
    this.guardStatus(body.status, body.message);
    return body.list ?? [];
  }

  async getCompanyOverview(corp_code: string): Promise<Record<string, string>> {
    const url = this.buildUrl("company.json", { corp_code });
    const body = await this.request<Record<string, string> & { status: string }>(url);
    this.guardStatus(body.status, body.message as string | undefined);
    return body;
  }

  private async request<T>(url: string): Promise<T> {
    await this.bucket.take();
    const res = await this.http.get(url);
    if (!res.ok) throw new DartApiError(String(res.status), `HTTP ${res.status}`);
    return (await res.json()) as T;
  }

  private guardStatus(status: string, message?: string): void {
    if (status === "000") return;
    throw new DartApiError(status, message ?? "unknown");
  }

  private buildUrl(path: string, params: Record<string, string>): string {
    const usp = new URLSearchParams({ crtfc_key: this.apiKey, ...params });
    return `${this.baseUrl}/${path}?${usp.toString()}`;
  }

  private formatDate(yyyymmdd: string): string {
    if (yyyymmdd.length !== 8) return yyyymmdd;
    return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
  }

  private classifyReport(name: string): Disclosure["report_type"] {
    if (name.includes("분기")) return "quarterly";
    if (name.includes("반기")) return "semi";
    if (name.includes("사업")) return "annual";
    if (name.includes("주요")) return "material";
    return "other";
  }
}

class TokenBucket {
  private tokens: number;
  private last: number;

  constructor(
    private readonly capacity: number,
    private readonly refillPerSec: number,
  ) {
    this.tokens = capacity;
    this.last = Date.now();
  }

  async take(): Promise<void> {
    while (true) {
      const now = Date.now();
      const add = ((now - this.last) / 1000) * this.refillPerSec;
      this.tokens = Math.min(this.capacity, this.tokens + add);
      this.last = now;
      if (this.tokens >= 1) {
        this.tokens -= 1;
        return;
      }
      const waitMs = Math.ceil(((1 - this.tokens) / this.refillPerSec) * 1000);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
}
