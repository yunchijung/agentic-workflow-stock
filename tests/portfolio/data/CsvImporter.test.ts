/**
 * CsvImporter — TDD tests (BEFORE implementation).
 *
 * Broker-agnostic CSV parser. Detects broker by header signature, normalizes
 * Korean date formats (YYYY.MM.DD, YYYYMMDD, YYYY-MM-DD), thousand separators,
 * signed qty. All monetary fields use Money (no raw float arithmetic).
 */
import { CsvImporter } from "../../../src/portfolio/data/CsvImporter";
import { Money, KRW } from "../../../src/portfolio/money/decimal";

const samsungCsv = `종목코드,종목명,수량,평균매입가,거래일자
005930,삼성전자,10,"75,000",2026.04.01
000660,SK하이닉스,5,"145,000",2026.04.02
`;

const miraeCsv = `Ticker,Name,Qty,AvgPrice,TradeDate
005930,Samsung Elec,10,75000,20260401
`;

const kbCsv = `거래일,종목코드,종목명,매매구분,체결수량,체결단가
2026-04-01,005930,삼성전자,매수,10,75000
2026-04-10,005930,삼성전자,매도,5,79000
`;

describe("CsvImporter", () => {
  const importer = new CsvImporter();

  test("1. detectFormat identifies Samsung Securities (Korean headers)", () => {
    expect(importer.detectFormat(samsungCsv)).toBe("samsung");
  });

  test("2. detectFormat identifies Mirae Asset (English headers)", () => {
    expect(importer.detectFormat(miraeCsv)).toBe("mirae");
  });

  test("3. detectFormat identifies KB with buy/sell column", () => {
    expect(importer.detectFormat(kbCsv)).toBe("kb");
  });

  test("4. detectFormat returns 'unknown' for random content", () => {
    expect(importer.detectFormat("foo,bar\n1,2")).toBe("unknown");
  });

  test("5. parse samsung CSV yields Position[] with Money values", () => {
    const { positions } = importer.parse(samsungCsv, "samsung");
    expect(positions).toHaveLength(2);
    expect(positions[0].ticker).toBe("005930");
    expect(positions[0].qty).toBe(10);
    expect(positions[0].avgCost.equals(Money.of("75000", KRW))).toBe(true);
  });

  test("6. parse kb CSV yields Transaction[] with buy and sell kinds", () => {
    const { transactions } = importer.parse(kbCsv, "kb");
    expect(transactions).toHaveLength(2);
    expect(transactions[0].kind).toBe("buy");
    expect(transactions[1].kind).toBe("sell");
    if (transactions[0].kind === "buy") {
      expect(transactions[0].price.equals(Money.of("75000", KRW))).toBe(true);
    }
  });

  test("7. parse invalid CSV rows are skipped (graceful degradation)", () => {
    const broken = `종목코드,종목명,수량,평균매입가,거래일자
005930,삼성전자,10,"75,000",2026.04.01
,,,,`;
    const { positions } = importer.parse(broken, "samsung");
    expect(positions).toHaveLength(1);
  });
});
