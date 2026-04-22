/**
 * CsvImporter — parses broker CSV exports into Position[] / Transaction[].
 *
 * Tests: tests/portfolio/data/CsvImporter.test.ts (written first).
 *
 * Per R-3 §4.3, CSV upload is the lowest-regulatory-risk aggregation path.
 * Formats supported: Samsung (Korean headers), Mirae (English), KB (Korean +
 * buy/sell column), Kiwoom, 'unknown'. All monetary values are Money (no
 * raw float — ADR from I-1).
 */
import { Money, KRW } from "../money/decimal";
import type { Position, Transaction } from "./types";

export type BrokerFormat = "samsung" | "mirae" | "kb" | "kiwoom" | "unknown";

interface ParseResult {
  positions: Position[];
  transactions: Transaction[];
}

export class CsvImporter {
  detectFormat(csv: string): BrokerFormat {
    const header = (csv.split(/\r?\n/)[0] ?? "").toLowerCase();
    if (header.includes("매매구분") && header.includes("체결수량")) return "kb";
    if (header.includes("종목코드") && header.includes("평균매입가")) return "samsung";
    if (/^ticker,name,qty,avgprice/.test(header)) return "mirae";
    if (header.includes("보유수량") && header.includes("매입평균")) return "kiwoom";
    return "unknown";
  }

  parse(csv: string, format: BrokerFormat): ParseResult {
    const rows = parseCsvRows(csv);
    if (rows.length < 2) return { positions: [], transactions: [] };
    const [, ...data] = rows;
    switch (format) {
      case "samsung":
      case "mirae":
      case "kiwoom":
        return { positions: this.parsePositions(data, format), transactions: [] };
      case "kb":
        return { positions: [], transactions: this.parseKbTransactions(data) };
      default:
        return { positions: [], transactions: [] };
    }
  }

  private parsePositions(rows: string[][], broker: BrokerFormat): Position[] {
    const out: Position[] = [];
    for (const r of rows) {
      if (r.length < 4 || !r[0]) continue;
      const qty = Number(r[2].replace(/,/g, ""));
      const priceStr = r[3].replace(/,/g, "").replace(/"/g, "");
      if (!Number.isFinite(qty) || qty <= 0) continue;
      out.push({
        ticker: r[0],
        qty,
        avgCost: Money.of(priceStr, KRW),
        broker,
      });
    }
    return out;
  }

  private parseKbTransactions(rows: string[][]): Transaction[] {
    const out: Transaction[] = [];
    for (const r of rows) {
      if (r.length < 6 || !r[0]) continue;
      const qty = Number(r[4].replace(/,/g, ""));
      const price = r[5].replace(/,/g, "");
      if (!Number.isFinite(qty) || qty <= 0) continue;
      const kind: "buy" | "sell" = r[3] === "매도" ? "sell" : "buy";
      out.push({
        kind,
        ticker: r[1],
        qty,
        price: Money.of(price, KRW),
        tradedAt: `${normalizeDate(r[0])}T00:00:00+09:00`,
      });
    }
    return out;
  }
}

/**
 * Minimal CSV parser sufficient for broker statements. Handles quoted fields
 * (with embedded commas) and CRLF. Not a general RFC-4180 impl — broker
 * statements are narrow enough to not need full spec coverage.
 */
function parseCsvRows(csv: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQ = false;
  for (let i = 0; i < csv.length; i += 1) {
    const c = csv[i];
    if (inQ) {
      if (c === '"') inQ = false;
      else field += c;
    } else if (c === '"') {
      inQ = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      out.push(row);
      row = [];
      field = "";
    } else if (c === "\r") {
      /* skip */
    } else {
      field += c;
    }
  }
  if (field || row.length) {
    row.push(field);
    out.push(row);
  }
  return out.filter((r) => r.some((f) => f.trim() !== ""));
}

/** Normalize YYYY.MM.DD, YYYY-MM-DD, YYYYMMDD → YYYY-MM-DD. */
function normalizeDate(v: string): string {
  const s = v.trim();
  if (/^\d{4}[./-]\d{2}[./-]\d{2}$/.test(s)) return s.replace(/[./]/g, "-");
  if (/^\d{8}$/.test(s)) return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  return s;
}
