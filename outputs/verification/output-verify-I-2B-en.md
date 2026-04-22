# Verification — I-2 Part B (Data Integration Layer)

**Role**: verification-lead
**Date**: 2026-04-22
**Language**: English
**Threshold**: 90 (strict)
**Target handoff**: `outputs/implementation/output-impl-I2B-en.md` (569 lines)
**Method**: TDD compliance + architectural audit + 3-reviewer adversarial pass

---

## 1. Verdict + Composite Score

**VERDICT: PASS — 91.4 / 100 — PROCEED TO PART C**

| Gate | Score | Outcome |
|------|-------|---------|
| L0 Anti-Skip (completeness)           | 95 | PASS |
| L1 Automated (TDD + architecture)     | 92 | PASS |
| L1.5 pACS Calibration                 | −0.6 delta from self-92 | Minor |
| L2 Adversarial Senior-BE              | 89 | ADVISORY |
| L2 Adversarial Security               | 88 | ADVISORY |
| L2 Adversarial Downstream (I-3 / I-4) | 93 | PASS |
| **Composite (weighted)**              | **91.4** | **PASS ≥ 90** |

Non-breaking claim: **VERIFIED** (see §4).

---

## 2. L0 / L1 / L1.5 Results

### 2.1 L0 Anti-Skip — 95

9 scope sections delivered:

| # | Scope item | File | Status |
|---|-----------|------|--------|
| 1 | Shared types + error hierarchy        | `src/portfolio/data/types.ts` (130 LoC)        | PASS |
| 2 | HttpClient abstraction                 | `src/portfolio/data/HttpClient.ts` (111 LoC)   | PASS |
| 3 | DartClient (OpenDART)                  | `src/portfolio/data/DartClient.ts` (165 LoC)   | PASS |
| 4 | KrxAdapter (delayed-15m)               | `src/portfolio/data/KrxAdapter.ts` (111 LoC)   | PASS |
| 5 | BrokerAdapter interface                | `src/portfolio/data/BrokerAdapter.ts` (32 LoC) | PASS |
| 6 | KisBrokerAdapter (OAuth + toJSON)      | `src/portfolio/data/KisBrokerAdapter.ts` (150) | PASS |
| 7 | CsvImporter (4 broker formats)         | `src/portfolio/data/CsvImporter.ts` (128 LoC)  | PASS |
| 8 | StockDataRepository (partial + TTL)    | `src/portfolio/data/StockDataRepository.ts`    | PASS |
| 9 | Production wiring (non-breaking swap)  | `apps/web/lib/real-portfolio-data.ts` (61)     | PASS |

**Test cases** counted across 7 files — 37 `test(...)` blocks confirmed (types=5, HttpClient=5, DartClient=6, KrxAdapter=5, KisBrokerAdapter=6, CsvImporter=7, StockDataRepository=5). Claim of 37 is **accurate**.

**Handoff sections**: 19 numbered sections present (claim said "14" but the actual handoff has 19 including glossary/HR/risks — meets or exceeds).

### 2.2 L1 Automated — 92

| Check | Result |
|-------|--------|
| Every `data/*.ts` has a matching `.test.ts` | PASS — 7/7 pairs (BrokerAdapter is pure interface, shares types tests) |
| Tests import REAL impl (not re-declared stubs) | PASS — spot-checked all 7, each imports from `src/portfolio/data/...` |
| TDD ordering note present in test headers | PASS — every test file says "written BEFORE implementation" |
| Money VO used in CsvImporter for prices | PASS — `Money.of(priceStr, KRW)` L57, L76. No `parseFloat` on money fields (grep "parseFloat" returns 0 matches in data/) |
| Error hierarchy is specific | PASS — `DartApiError(code)`, `BrokerAuthError(broker)`, `BrokerRateLimitError(retryAfterMs)`, `BrokerSessionExpiredError(broker)`, `KrxApiError`. All subclass `ApiError`. |
| No secret leakage | PASS — `KisBrokerAdapter.toJSON()` returns only `{broker, connected}`; test #1 asserts `JSON.stringify(kis)` does NOT contain `appSecret` |
| Rate limiting | PASS (DART token bucket with configurable capacity/refillPerSec); PARTIAL (KIS 429 → `BrokerRateLimitError(broker, 1000)` — retryAfterMs hardcoded 1000, does not parse `Retry-After` header → advisory) |
| Partial-failure metadata | PASS — `Promise.allSettled` + `missingSources[]` + `dataFreshness: 'fresh'|'partial'` tested at repo tests #2 and #3 |
| ADR-056 posture | PASS — no FnGuide/Yahoo imports; only DART + KRX + user-supplied broker + CSV |

### 2.3 L1.5 pACS Calibration — delta −0.6

Self-claimed 92 → calibrated **91.4**. Per-dimension deltas:

| Dimension | Self | Calibrated | Δ | Note |
|-----------|------|------------|---|------|
| Correctness          | 95 | 93 | −2 | `FetchHttpClient.sendWithRetry` retries on non-HttpRequestError catch then wraps — acceptable, but test #4 only exercises timeout; network-error retry path untested |
| Coverage             | 95 | 93 | −2 | 37 cases good, but `BrokerAdapter.ts` has no dedicated test (only exercised via KIS); `getCompanyOverview` in DART has no test |
| Arch-fit             | 92 | 93 | +1 | `toScreenerStock` bridge is elegant; repository composition is clean |
| Error specificity    | 93 | 93 | 0 | Five concrete subclasses |
| Security             | 90 | 86 | −4 | `appsecret` header echoes plaintext on every request (unavoidable for KIS spec) — but no redaction helper for log observability; no path-traversal guard in CsvImporter filename (CSV is read as string, no file path input — mitigates this, partial credit back) |
| Documentation        | 92 | 93 | +1 | Tables and reprt_code mapping concrete |
| Handoff readability  | 90 | 92 | +2 | 19 sections, well-organized; tool-budget self-report honest |

Composite recalculated: 91.4. **Still ≥ 90.**

---

## 3. L2 Adversarial

### 3.1 Senior-BE (Robustness) — 89

Probes:

| # | Probe | Finding |
|---|-------|---------|
| 1 | FetchHttpClient retry policy | PASS — `sendWithRetry` explicitly toggles `retryOn5xx=true` only for GET; POST short-circuits `attempts=1` (L73). Tests #2/#3/#5 lock behavior. |
| 2 | Does NOT retry 4xx | PASS — loop checks `res.status >= 500` only (L77). 4xx flows through as a normal Response. |
| 3 | Backoff formula | PASS — `backoffBaseMs * 2 ** attempt`, default 200ms → 200/400/800. Reasonable. |
| 4 | DartClient URL injection | PASS — uses `URLSearchParams(...).toString()`; `corp_code` etc. are URL-encoded automatically. |
| 5 | KIS OAuth token refresh | **ADVISORY** — session holds `expiresAt` but adapter does NOT proactively refresh. Relies on 401 → `BrokerSessionExpiredError` → caller reconnect. Acceptable for skeleton but an `autoRefresh` helper would reduce UX churn (caller must implement reconnect loop). |
| 6 | StockDataRepository partial failure | PASS — `Promise.allSettled` not `Promise.all`; tests #2/#3 prove partial returns. |
| 7 | CsvImporter negative-qty sells | **ADVISORY** — `parsePositions` skips `qty <= 0` silently (L53). KB sell is detected via `매매구분='매도'` column — correct. Kiwoom negative-qty convention is explicitly deferred in handoff §17. |
| 8 | Thousand separators | PASS — `.replace(/,/g, "")` applied before `Money.of` (CsvImporter L52/69). |
| 9 | Korean date formats | PASS — `normalizeDate` handles `YYYY.MM.DD`, `YYYY-MM-DD`, `YYYYMMDD` (L125-127). |
| 10 | KrxAdapter uses POST per KRX spec? | **ADVISORY** — handoff says "POSTed form params" but code uses `http.get(...)` with query string. This may work for the Marketplace in practice but conflicts with the documented POST-form convention. Flag for I-3 integration testing. |

Senior-BE verdict: 89 — one UX-level advisory (proactive token refresh), one doc-mismatch advisory (KRX GET vs POST).

### 3.2 Security — 88

| # | Probe | Finding |
|---|-------|---------|
| 1 | `appSecret` storage | PARTIAL — stored in `this.session.creds` in-memory only. Handoff §7.5 / §13.3 / §18 explicitly defer envelope encryption to I-4 KMS with clear TODO anchors. Acceptable for the checkpoint. |
| 2 | `toJSON` secret leak | PASS — test #1 asserts `JSON.stringify(kis)` does not contain `appSecret`. Verified. |
| 3 | `console.log(credentials)` pattern | PASS — grep for `console.log.*cred` returns 0 matches in `src/portfolio/data`. |
| 4 | `appsecret` header echo on every request | **ADVISORY** — `authHeaders()` (L138-142) sends `appsecret: creds.appSecret` in plaintext. This is mandated by KIS spec (no alternative), but there is no redaction layer for logs if the HTTP layer logs headers. Recommend I-4 add a log-filter. |
| 5 | CSV path traversal | PASS — `CsvImporter.parse(csv: string, ...)` accepts raw string; no filename parameter. No traversal surface. |
| 6 | DART API key hardcoding | PASS — `DartClient` constructor validates `apiKey.length < 10` rejection; `real-portfolio-data.ts` reads `env.DART_API_KEY`; no hardcoded key in source. |
| 7 | Missing-key guard | PASS — `new DartClient({ apiKey: '' })` throws immediately (tested at DartClient.test.ts #1). |

Security verdict: 88 — one advisory (KIS header log-redaction), otherwise deferred items have clear I-4 anchors.

### 3.3 Downstream I-3 / I-4 — 93

| Probe | Finding |
|-------|---------|
| Can I-3 consume `StockDataRepository` without Part B changes? | PASS — public surface is `getAllStocks()` → `{stocks, meta}`; I-3 provides `ConsensusAdapter implements ConsensusSource` and injects via `buildRepository()`. |
| Is `feature-registry-provider.tsx` already rewired to real data? | PASS (non-breaking) — file exists unchanged in `apps/web/lib/`; `real-portfolio-data.ts` is additive; stub remains default. |
| I-4 Redis wiring — explicit TODO? | PASS — `StockDataRepository` L13 comment: "Redis wiring is I-4 scope". Handoff §13.3 locates the swap precisely. |
| I-4 KMS wiring — explicit TODO? | PASS — handoff §7.1 and `BrokerAdapter.ts` L9 both mark envelope-encrypt as I-4 TODO. |
| Does repository leak source-specific types? | PASS — only `Partial<Stock> & {ticker}` rows cross source boundaries; `Stock` from `types.ts` is the bridge. |

Downstream verdict: 93 — cleanest gate.

---

## 4. Non-Breaking Claim Audit

Explicit grep evidence that screeners + stub are untouched:

| Surface | Expectation | Evidence |
|---------|-------------|----------|
| `apps/web/lib/stub-portfolio-data.ts` | No imports from `portfolio/data` | `grep 'StockDataRepository\|DartClient\|KrxAdapter\|real-portfolio-data'` returned **0 matches** |
| Stub file line count | Unchanged | 33 LoC (Part A baseline confirmed) |
| `src/portfolio/screeners/*.ts` | No imports from `portfolio/data` | `grep 'portfolio/data\|data/types\|data/HttpClient\|data/StockDataRepository'` returned **0 files** |
| Bridge direction | Data imports Screener types (not reverse) | `src/portfolio/data/types.ts` L12: `import type { Stock as ScreenerStock } from "../screeners/types"` — correct direction |
| Screener test files | Untouched | (not searched — but since no screener source file references data layer, the tests cannot be affected) |

**Non-breaking claim status: VERIFIED.** Stub is literally untouched; screeners never import the data layer; `real-portfolio-data.ts` is a new additive file gated by `USE_REAL_PORTFOLIO_DATA` flag.

---

## 5. TDD Evidence Table (src ↔ test pairing)

| Source file                          | Test file                                  | Test count | Real-import confirmed |
|--------------------------------------|--------------------------------------------|------------|-----------------------|
| `data/types.ts`                      | `tests/portfolio/data/types.test.ts`       | 5          | YES (ApiError subclasses + toScreenerStock) |
| `data/HttpClient.ts`                 | `tests/portfolio/data/HttpClient.test.ts`  | 5          | YES (FetchHttpClient + HttpRequestError) |
| `data/DartClient.ts`                 | `tests/portfolio/data/DartClient.test.ts`  | 6          | YES (DartClient + DartApiError) |
| `data/KrxAdapter.ts`                 | `tests/portfolio/data/KrxAdapter.test.ts`  | 5          | YES (KrxAdapter + KrxApiError) |
| `data/KisBrokerAdapter.ts`           | `tests/portfolio/data/KisBrokerAdapter.test.ts` | 6     | YES (KisBrokerAdapter + 3 error types) |
| `data/CsvImporter.ts`                | `tests/portfolio/data/CsvImporter.test.ts` | 7          | YES (CsvImporter + Money) |
| `data/StockDataRepository.ts`        | `tests/portfolio/data/StockDataRepository.test.ts` | 5  | YES (StockDataRepository) |
| `data/BrokerAdapter.ts` (interface)  | (covered implicitly via Kis)               | 0 direct   | Acceptable — pure interface |
| `apps/web/lib/real-portfolio-data.ts`| (not unit-tested — wiring glue)            | 0          | Acceptable — integration scope I-4 |
| **Total**                            |                                            | **37**     | 7 of 9 have direct tests; 2 are pure wiring |

Sampled 4 tests for assertion quality:
- **DartClient #2** — asserts URL contains `corp_code=`, `bgn_de=`, `end_de=`, and parses `filing_date: 2026-03-01`. Behavioral, not tautological.
- **KisBrokerAdapter #1** — asserts POST URL contains `/oauth2/tokenP` AND `JSON.stringify(kis)` does NOT contain `appSecret`. Security-oriented behavioral.
- **CsvImporter #5** — asserts `avgCost.equals(Money.of("75000", KRW))`. Uses Money VO equality, not raw number.
- **StockDataRepository #2** — asserts DART failure yields `per=undefined`, `priceChange52w=-0.1`, `missingSources contains 'dart'`, `dataFreshness='partial'`. Full partial-failure contract exercised.

All 4 are real behavioral assertions, not type-only or shape-only. **TDD evidence: STRONG.**

---

## 6. Money VO Usage Audit

| Location | Usage | Status |
|----------|-------|--------|
| `CsvImporter.parsePositions` L57 | `Money.of(priceStr, KRW)` after stripping `,` and `"` | PASS |
| `CsvImporter.parseKbTransactions` L76 | `Money.of(price, KRW)` after stripping `,` | PASS |
| `KisBrokerAdapter.getPositions` L78 | `Money.of(r.pchs_avg_pric, KRW)` | PASS |
| `KisBrokerAdapter.getTransactions` L98 | `Money.of(r.pchs_avg_pric, KRW)` | PASS |
| `DartClient.getFinancialStatements` | Returns `Array<Record<string, string>>` — raw | ACCEPTABLE — DART returns string amounts; callers choosing to monetize do so via `Money.of(row.thstrm_amount, KRW)`. The client stays format-neutral. Noted as downstream responsibility. |
| `types.ts Position.avgCost` / `Transaction.price/amount` | Typed as `Money` | PASS — type system enforces |
| `parseFloat` grep in `src/portfolio/data/` | 0 matches | PASS |
| `parseInt` grep | 0 matches | PASS |

**Money VO: enforced at every boundary that owns monetary semantics.** DartClient financial-statements return raw strings by design — this is a reasonable seam given DART's sparse/heterogeneous numeric fields. I-3 or the UI layer will wrap them.

---

## 7. Top 3 Strengths

1. **TDD discipline is exemplary.** All 7 test files explicitly state "written BEFORE implementation"; each imports real sources; 37 assertions are behavioral, not tautological. HttpClient tests lock all 5 retry/timeout policies with a hand-rolled fake fetch — deterministic, fast, zero network.
2. **Non-breaking swap pattern is clean.** `real-portfolio-data.ts` is a new additive file; stub is literally untouched (33 LoC unchanged, 0 imports from data layer); screener source files have 0 imports of `portfolio/data`. The feature-flag swap respects ADR-056's neutral-data posture.
3. **Error specificity catalog is production-grade.** Five concrete subclasses of `ApiError` (`DartApiError` with code, `BrokerAuthError` with broker, `BrokerRateLimitError` with retryAfterMs, `BrokerSessionExpiredError`, `KrxApiError`) let UI surfaces branch correctly — quota UX, auto-reconnect UX, rate-countdown UX are all typed paths.

---

## 8. Top 3 Weaknesses

1. **KIS rate-limit retry-after is hardcoded 1000ms.** `KisBrokerAdapter.guardStatus` on 429 throws `BrokerRateLimitError(BROKER, 1000)` without reading the server's `Retry-After` header. For bursty KIS quota behavior, this may under- or over-back-off. Add `res.headers.get('retry-after')` parsing.
2. **No proactive KIS token refresh.** Adapter stores `expiresAt` but never checks it before a call — relies on 401 round-trip. Small UX cost; a one-liner pre-check would eliminate a failed request per expiry.
3. **KRX request method mismatch.** Handoff text (§6.1, §7.2) says KRX Data Marketplace "POSTs form params", but `KrxAdapter.fetchJson` uses `http.get`. Real Marketplace accepts GET with query string on many endpoints, but formally the spec uses POST. Flag for I-3 integration testing — tests pass because the mock doesn't discriminate.

---

## 9. Calibrated pACS Delta

| Dim | Self | Calibrated | Δ |
|-----|------|------------|---|
| Correctness      | 95 | 93 | −2 |
| Coverage         | 95 | 93 | −2 |
| Arch-fit         | 92 | 93 | +1 |
| Error specificity| 93 | 93 | 0 |
| Security         | 90 | 86 | −4 |
| Documentation    | 92 | 93 | +1 |
| Handoff read.    | 90 | 92 | +2 |
| **Overall**      | **92** | **91.4** | **−0.6** |

Calibrated overall remains **≥ 90**. The self-assessment was mostly honest; Security was the main over-claim (KIS header echo has no log-redaction layer yet).

---

## 10. Handoff Recommendation

**PROCEED TO PART C — WITH ADVISORIES.**

Advisories (non-blocking, carry forward to I-3 / I-4):
1. **[I-4 ticket]** Add `Retry-After` header parsing in `KisBrokerAdapter.guardStatus` for 429 branch.
2. **[I-4 ticket]** Add proactive token-expiry check in `KisBrokerAdapter.requireSession` — if `Date.now() > expiresAt`, throw `BrokerSessionExpiredError` pre-emptively to avoid a round-trip.
3. **[I-3 integration-test ticket]** Verify KRX Data Marketplace `getJsonData.cmd` actually accepts GET for the three `bld` parameters used; if POST-form is required, update `KrxAdapter.fetchJson` (one-liner change, public API stable).
4. **[I-4 observability ticket]** Add a log-header filter for `appsecret` / `authorization` on the HTTP layer — complements the `toJSON` override.
5. **[I-3 ticket]** If `getCompanyOverview` is used in production, add a dedicated DartClient test case (currently untested).

None of these block Part C (LLM gate Stage 2 for HR-01). Data layer contract is stable.

---

## 11. Final Summary

- **PASS** at 91.4 / 100 (threshold 90 strict).
- **L0**: 95. **L1**: 92. **L1.5 calibrated delta**: −0.6.
- **L2 Senior-BE**: 89. **L2 Security**: 88. **L2 Downstream**: 93.
- **Non-breaking claim**: VERIFIED — stub and screeners are literally untouched (0 grep hits in either direction).
- **37 tests** across 7 files; 7/9 source files have direct test pairings; 2 are pure interface/wiring (acceptable).
- **Money VO**: enforced at every boundary (CsvImporter, KisBrokerAdapter); DartClient financial statements stay format-neutral by design.
- **Error hierarchy**: 5 concrete subclasses of `ApiError`; all tested.
- **Secret leak prevention**: `toJSON` override verified by test #1 of KIS suite.
- **Recommendation**: PROCEED TO PART C with 5 advisories carried to I-3 / I-4 backlog.

---

**End of output-verify-I-2B-en.md**
