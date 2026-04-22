# P-1: Product Architecture & Feature Specification — Planning Synthesis

## Personal Investor Portfolio Management Web App for Korean Individual Investors

**Step ID**: P-1 (planning synthesis half — planning-lead role)
**Agent**: planning-lead (second role in P-1 team; synthesizes workflow-architect's architecture)
**Date**: 2026-04-22
**Status**: Canonical planning output — authoritative input for P-2 (Roadmap), P-3 (Risk), I-1..I-4 (Implementation)
**Language**: English (authoritative)
**Depends on**: R-1 (Market), R-2 (Tech), R-3 (Regulatory), R-3 verification report, and `outputs/architecture/output-arch-P-1-en.md` (architect half — 1,430 lines, 86/100 pACS)

**Relationship to architecture document**: The architect's document (`output-arch-P-1-en.md`) is AUTHORITATIVE for system architecture, Feature Registry schema (§3), DB schema (§5), API design (§6), compliance layer (§7), component hierarchy (§8), task graph (§10), and risk register (§11). This planning synthesis CITES those sections and ADDS: prioritized feature spec with testable acceptance criteria, sprint calendar, compliance shipping checklist, data contracts, and answers to the three Open Questions deferred by the architect.

---

## 1. Executive Summary

The product is a **brokerage-agnostic, KRX-native portfolio management web app** for Korean retail investors, architected as a Schema-driven Hybrid Interface (thin UI shell + Feature Registry + Prescriptive-Advice Gate) per `output-arch-P-1-en.md §2–§3`. The MVP ceiling is legally hard-capped at **"information + analytics + education"** — no personalized buy/sell/hold prescriptions — so the product operates below the 투자자문업 (Investment Advisory) threshold and avoids the KRW 250M capital and FSC registration burden per R-3 §1.2. The MVP shape is: **34 features across 6 two-week sprints (12 weeks after a 2-week Sprint 0)**, persona-sequenced from the Consolidator (R-1 §3.1) in Sprints 1–3 through Optimizer (R-1 §3.2) in Sprints 4–5 to Beginner (R-1 §3.3) in Sprint 6, with broker adapters (KIS/Kiwoom/NH) forked in parallel during Sprint 4 per architect §10.4(a). Before I-1 can begin, seven human decisions MUST be resolved (§11): LLM provider selection, legal-counsel retainer engagement, broker-ToS legal interpretation, MyData partner short-list approval, minor-age verification method sign-off, real-time-data trigger metrics, and MVP go/no-go gate at ≥ 90% of compliance checklist. The spine of the plan is the Feature Registry as a single schema-driven SOT, and the Prescriptive-Advice Gate as a cross-cutting interceptor — both must be in place by end of Sprint 0, before any customer-facing feature is built.

---

## 2. Product Scope & Positioning

### 2.1 Product One-Liner (Primary Persona: Consolidator 3.1)

> **"See every share you own, in every brokerage, in won — with Korean tax clarity and zero prescriptions."**

This one-liner is calibrated for Kim Jihoon (R-1 §3.1, age 28–42, 2–3 brokerage accounts, 30–150M KRW portfolio, salary 40–80M KRW/yr). The phrase "every brokerage" promises cross-brokerage consolidation (R-1 §2.1, the single most-cited gap); "in won" solves the FX-impact blind spot (R-1 §4.4); "Korean tax clarity" answers overseas-stock capital-gains pain (R-1 §2.2); "zero prescriptions" sets the regulatory boundary in the user's mental model from the first impression.

### 2.2 Persona-by-Persona Value Proposition

| Persona | R-1 § | Primary Pain Addressed | MVP Feature Set (persona-weighted) |
|---------|-------|-------------------------|------------------------------------|
| **3.1 The Consolidator** (PRIMARY) | R-1 §3.1 | Can't see total portfolio across brokerages | FEAT-01..07 (manual/CSV/broker-API consolidation), FEAT-08 (true KRW performance), FEAT-12–13 (dividend calendar + disclosures), FEAT-16 (overseas tax) |
| **3.2 The Optimizer** (SECONDARY) | R-1 §3.2 | No tool for asset-allocation analysis across accounts | FEAT-09 (sector allocation), FEAT-10 (concentration), FEAT-11 (risk metrics Sharpe/volatility/MDD), FEAT-18 (ETF comparison), FEAT-19 (benchmark), FEAT-20 (target drift) |
| **3.3 The Beginner** (TERTIARY) | R-1 §3.3 | "Am I doing okay?" — wants guidance without overwhelm | FEAT-21 (educational chat), FEAT-17 (ISA/IRP calc), portfolio health derived from FEAT-10/11 with plain-language framing |

### 2.3 Explicit Out-of-Scope (MVP)

Per R-3 §10.1 NO-GO list and architect §4.2 classification principles, the following are **explicitly out of MVP scope**:

1. Personalized buy/sell/hold recommendations (triggers 투자자문업 — R-3 §1.2).
2. Automated tax-loss harvesting prescriptions (crosses advisory ceiling — R-3 §6.3).
3. Robo-advisor discretionary portfolio management (requires Koscom RATB — R-3 §1.3).
4. Real-time KRX market data (requires Koscom commercial license — R-3 §3.1; MVP ships 15-min delayed).
5. MyData cross-brokerage auto-aggregation (requires KRW 500M + license — R-3 §4.1; MVP uses manual + CSV + per-user broker API keys).
6. FnGuide fundamentals exposure to end-users (default subscription prohibits consumer exposure — R-3 §5.1, verification report Finding #2).
7. Yahoo Finance / Google Finance as production data source (ToS + reliability — R-3 §5.3).
8. Community / social portfolio sharing (unmoderated UGC risks 유사투자자문업 — R-3 §10.3).
9. Crypto holdings (deferred until 2027 crypto tax clarity — R-3 §6.1; AML heightened).
10. English UI / EU users (keeps the app out of GDPR territorial scope — R-3 §2.6).
11. Mobile native apps (web-first per R-2 §1; mobile deferred post-MVP).
12. Order execution of any kind (would trigger 투자중개업).
13. Custody of user funds (would trigger EFTA/특정금융정보법 heightened scope — R-3 §2.3).

---

## 3. Feature Specification (Canonical MVP — 20 features)

This is THE authoritative feature list for I-1..I-4. Each feature is independently verifiable via its acceptance criteria. Registry entries for all 20 must be seeded in `feature_registry` during I-1 (architect §5.2).

### 3.1 MVP Features (Sprint-sequenced)

#### FEAT-01: Portfolio Overview Widget
- **feature_id**: `portfolio.overview_widget`
- **name**: Portfolio Overview
- **description**: Total value, day P&L, total return shown in KRW, refreshed every 60s from delayed quotes.
- **persona_primary**: 3.1 Consolidator
- **value_proposition**: Single-glance answer to "what is my total portfolio worth right now?"
- **ui_hint**: `widget` (architect §3.3)
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. GET `/api/v1/portfolios/{id}/overview` returns `{total_value_krw, day_pnl_krw, total_pnl_krw, as_of}` per architect §6.3.
  2. Widget renders on Dashboard with p95 server response < 200 ms (architect §2.3 NFR).
  3. Values reconcile exactly with sum of (holdings.quantity × latest_quote) + cash, validated against fixture portfolio in unit test.
  4. Stale-quote badge appears if `as_of` > 15 min old.
  5. Registry entry exists with `ui_hint=widget`, `risk_level=low`, `advisory_risk=false`.
- **dependencies**: FEAT-02 (holdings), FEAT-24 (auth), FEAT-35 (KRX delayed adapter infrastructure).
- **sprint_target**: Sprint 2

#### FEAT-02: Holdings List
- **feature_id**: `portfolio.holdings`
- **name**: Holdings List
- **description**: List of all current positions with ticker, name (Korean + English), quantity, avg cost, current quote, position value, unrealized P&L.
- **persona_primary**: 3.1
- **value_proposition**: The canonical "what do I own" view.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. Endpoint `GET /api/v1/portfolios/{id}/holdings` returns array shaped per architect §5.2 HOLDINGS table.
  2. Both KRW and original-currency values rendered for non-KRW holdings.
  3. Each row links to DART disclosures (FEAT-13) via ticker.
  4. Empty-state displays onboarding CTA (add transaction / import CSV).
  5. Sortable by value, P&L%, ticker.
- **dependencies**: FEAT-24 (auth), FEAT-03 or FEAT-05 (data ingress).
- **sprint_target**: Sprint 2

#### FEAT-03: Add Transaction (manual)
- **feature_id**: `portfolio.add_transaction`
- **name**: Add Transaction
- **description**: Form to log buy/sell/dividend/split/rights transaction manually.
- **persona_primary**: 3.1
- **value_proposition**: Zero-barrier onboarding before broker API / CSV are wired.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. Form renders from `input_schema` (architect §3.6 Example 2) via Form Generator — no feature-specific UI code.
  2. POST `/api/v1/portfolios/{id}/transactions` persists row to `transactions` table (architect §5.2) and updates `holdings` (unique on portfolio_id+ticker+exchange).
  3. Validation errors surface per-field (Zod client + server).
  4. Audit-log row written with feature_id + user_id + request payload (PII redacted) per architect §7.2.
  5. Undo/delete within 5 min without step-up (edit restriction tightens after).
- **dependencies**: FEAT-24 (auth), FEAT-34 (Form Generator), Feature Registry (I-1).
- **sprint_target**: Sprint 1

#### FEAT-04: Edit/Delete Transaction
- **feature_id**: `portfolio.mutate_transaction`
- **name**: Edit / Delete Transaction
- **description**: Amend or remove a previously-logged transaction.
- **persona_primary**: 3.1
- **value_proposition**: Correct mistakes without manually restating full history.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. PATCH and DELETE endpoints preserve immutability: actual implementation creates a new row with corrected values + soft-deletes original; NO in-place mutation of historical `transactions` (audit requirement).
  2. Deletion cascades to holdings recomputation within 2s.
  3. Audit log shows before+after values.
  4. Beyond 5 min, requires step-up auth.
- **dependencies**: FEAT-03.
- **sprint_target**: Sprint 1

#### FEAT-05: CSV Statement Import (top-5 brokers + generic)
- **feature_id**: `portfolio.csv_import`
- **name**: CSV Statement Import
- **description**: Upload broker-exported transaction CSV; parser detects broker by header heuristic and normalizes to canonical Transaction shape.
- **persona_primary**: 3.1
- **value_proposition**: Back-fill years of history in minutes; solves R-1 §2.2 "manual spreadsheet" pain in one step.
- **ui_hint**: form
- **risk_level**: high
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [csv_upload, internal]
- **acceptance_criteria**:
  1. Supported brokers: Kiwoom, Samsung, NH, Mirae Asset, KB, plus generic column-mapping UI for others (architect §9.4).
  2. File upload to S3 ap-northeast-2 with SSE-KMS (architect §2.4).
  3. Worker ECS task parses asynchronously; error-report shows per-row failures.
  4. Step-up auth required before upload (architect §3.4, high risk_level).
  5. Idempotency: re-upload same file (sha256) returns existing import_id; no duplicate transactions.
  6. Raw S3 object deleted after successful import (architect §5.2 csv_imports note).
  7. Detection heuristic accuracy ≥ 95% on labeled test corpus of 50+ real statements (fork §10.4(b): rule-based vs. small-ML).
- **dependencies**: FEAT-24 (auth+step-up), FEAT-25 (PIPA consent), S3/KMS infrastructure.
- **sprint_target**: Sprint 3

#### FEAT-06: Link Broker API Credentials
- **feature_id**: `account.link_broker_api`
- **name**: Link Broker API Credentials
- **description**: User provides KIS/Kiwoom/NH/eBest app_key + app_secret; stored envelope-encrypted in Secrets Manager (KMS ap-northeast-2).
- **persona_primary**: 3.1
- **value_proposition**: "Fetch my positions automatically without me typing them."
- **ui_hint**: form
- **risk_level**: high
- **advisory_risk**: false
- **license_required**: none (user-credential flow; architect §9.3; R-3 §4.2)
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. POST `/api/v1/accounts/broker-credentials` accepts `{broker, app_key, app_secret, account_alias}` per architect §3.6 Example 3.
  2. Secrets encrypted with KMS CMK in ap-northeast-2; raw never logged; access gated by step-up auth per architect §6.4.
  3. Credential verified by test-call to broker API before persisting; failure returns structured error.
  4. Audit log records link/rotate/revoke events with 3-year retention (PIPA Enforcement Decree — R-3 §7.4).
  5. User can list, rotate, and revoke credentials; revocation purges encrypted blob within 60s.
  6. Explicit consent `personal_info` + `credit_info` required before form submission (architect §7.2 consent granularity).
- **dependencies**: FEAT-24 (auth+step-up), FEAT-25 (PIPA consent), KMS/Secrets Manager infrastructure, **[HUMAN REVIEW] broker ToS interpretation**.
- **sprint_target**: Sprint 4

#### FEAT-07: Sync from Broker API (on-demand)
- **feature_id**: `account.broker_sync`
- **name**: Sync from Broker
- **description**: Pull current holdings + recent transactions from user's broker using their stored credentials.
- **persona_primary**: 3.1
- **value_proposition**: Keep portfolio current with one click; no more manual entry.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [kis_user, kiwoom_user, nh_user, ebest_user]
- **acceptance_criteria**:
  1. POST `/api/v1/accounts/broker-credentials/{id}/sync` fetches holdings via provider-agnostic `BrokerAdapter` interface (architect §9.3).
  2. Dedupe logic: transactions already in DB (by broker + exchange + execution timestamp + ticker + qty + price) are skipped.
  3. Rate-limit per architect §2.3: max 10/hour per user; server-side Redis counter.
  4. Broker outage / 5xx triggers circuit-breaker and user-facing "Try later" banner; no partial-state holdings.
  5. Read-only: `BrokerAdapter` has NO order-placement method surface at type level (architect §9.3).
  6. Works for KIS and Kiwoom in MVP; NH as fast-follow in Sprint 5 (forked — architect §10.4(a)).
- **dependencies**: FEAT-06, fork resolution.
- **sprint_target**: Sprint 4

#### FEAT-08: True Performance Attribution (KRW, FX-aware)
- **feature_id**: `analytics.true_performance_krw`
- **name**: True Performance (KRW)
- **description**: Total return separating capital gain, dividend, FX effect, and fees for each position and portfolio-wide.
- **persona_primary**: 3.1 + 3.2
- **value_proposition**: Answers R-1 §4.4 "is my stock up or is the dollar up?" — unique vs. every Korean tool.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false (purely backward-looking; not prescriptive)
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. GET `/api/v1/analytics/performance` returns `{total_return_pct, capital_gain_pct, dividend_pct, fx_impact_pct, fee_drag_pct, by_position[]}`.
  2. Calculation uses transaction-date FX rate from `fx_rates` hypertable (architect §5.2) — NOT current rate.
  3. Both time-weighted and money-weighted returns computed; UI shows TWR by default, MWR on toggle.
  4. All monetary arithmetic uses `decimal.js` — ESLint rule blocks raw float math on monetary columns (architect §11 Risk #9).
  5. Unit-test corpus of 20+ hand-calculated scenarios passes exactly to 2 decimal places.
  6. Benchmark comparison (KOSPI, S&P-500-in-KRW, 60/40) rendered inline (integrates with FEAT-19).
- **dependencies**: FEAT-01, FEAT-02, FX ingestion worker.
- **sprint_target**: Sprint 3

#### FEAT-09: Sector / Industry Allocation
- **feature_id**: `analytics.sector_allocation`
- **name**: Sector Allocation
- **description**: Pie + table of allocation by WICS sector (Korean) and GICS sector (global) — architect §5.2 TICKERS.
- **persona_primary**: 3.2 Optimizer
- **value_proposition**: "Am I over-concentrated in semiconductors?" answered with KRX-native classification.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. GET `/api/v1/analytics/allocation?dimension=wics|gics|geo`.
  2. Pie chart (Recharts) + data table; percentages sum to 100.00 ± 0.01.
  3. Drill-down row-click filters holdings list to that sector.
  4. Unknown sector ticker falls back to "Unclassified" with explicit flag.
- **dependencies**: FEAT-02, WICS/GICS ticker enrichment job.
- **sprint_target**: Sprint 3

#### FEAT-10: Concentration Analysis
- **feature_id**: `analytics.concentration_check`
- **name**: Concentration Analysis
- **description**: Single-name, sector, and geographic concentration indicators with generic heuristic thresholds.
- **persona_primary**: 3.2
- **value_proposition**: Surfaces hidden risk without prescribing trades.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: **true** (must pass through Prescriptive-Advice Gate — architect §3.5, §7.1)
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. Output envelope includes `advisory_notice: "This is information, not investment advice..."` (KR + EN) appended by Gate (architect §7.1.3).
  2. Classifier must return `gate.decision = allow` on the 50 permitted example outputs and `rewrite` or `refuse` on the 50 prescriptive outputs in the curated CI test corpus (architect §7.1.4).
  3. Output uses phrasing from architect §7.1.4 Permitted examples ("Your portfolio is 65% concentrated in technology") — never Forbidden phrasing ("Sell X").
  4. Single-name threshold visible: "positions > 10% of portfolio are above the 65th-percentile concentration heuristic" (generic rule, not personalized advice).
  5. Gate audit-log row written for every invocation per architect §7.1.3 stage 5.
- **dependencies**: FEAT-02, Prescriptive-Advice Gate (I-1), Gate test corpus.
- **sprint_target**: Sprint 4

#### FEAT-11: Risk Metrics (Volatility, Sharpe, Max Drawdown)
- **feature_id**: `analytics.risk_metrics`
- **name**: Risk Metrics
- **description**: Volatility (annualized), Sharpe ratio, Sortino ratio, max drawdown — computed on TimescaleDB snapshots.
- **persona_primary**: 3.2
- **value_proposition**: Institutional-grade metrics without institutional cost (R-1 §3.2).
- **ui_hint**: palette+form
- **risk_level**: low
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. POST `/api/v1/analytics/risk-metrics` with `{portfolio_id, window: "1y"|"3y"|"5y", risk_free_rate?}`.
  2. Risk-free rate defaults to Bank of Korea Base Rate (hard-coded monthly table; documented).
  3. All metrics computed from `portfolio_snapshots` hypertable (architect §5.2); fallback to reconstruction from `transactions` if < 30 snapshots exist (cold-start).
  4. Output envelope passes Prescriptive-Advice Gate; phrasing stays at "your 1y Sharpe is 0.92, sector median is 0.78" (informational).
  5. Confidence score in envelope reflects snapshot count (fewer snapshots → lower confidence).
- **dependencies**: FEAT-08, FEAT-30 (snapshots).
- **sprint_target**: Sprint 4

#### FEAT-12: Korean Dividend Calendar + Ex-Date Alerts
- **feature_id**: `market.dividend_calendar`
- **name**: Dividend Calendar
- **description**: Upcoming ex-dates, record dates, payment dates for Korean holdings; models the Korean pre-announcement ex-date quirk (R-3 §3.4).
- **persona_primary**: 3.1 + 3.2
- **value_proposition**: Never miss a dividend or ex-date quirk unique to KRX.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [dart, krx_delayed, internal]
- **acceptance_criteria**:
  1. Daily ingest job populates `corporate_actions` from DART + KRX (architect §5.2).
  2. Widget shows next 7/30/90-day ex-dates for user's holdings only.
  3. Ex-date calculation follows Korean rule (second-to-last business day of fiscal quarter before announcement).
  4. Notification (FEAT-31) fires T-2 business days before ex-date.
- **dependencies**: FEAT-02, DART client, FEAT-31.
- **sprint_target**: Sprint 5

#### FEAT-13: DART Disclosure Feed
- **feature_id**: `disclosure.latest_for_holdings`
- **name**: Disclosures for My Holdings
- **description**: Stream of DART disclosures filtered to user's current holdings (architect §3.6 Example 7).
- **persona_primary**: 3.1
- **value_proposition**: Real-time corporate-event awareness without a second tab.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [dart, internal]
- **acceptance_criteria**:
  1. Worker polls DART Open API at 15-min cadence (architect §9.1); Redis 15-min cache.
  2. Widget shows last 10 disclosures with filter (material / periodic / all).
  3. Click-through deeplink to DART source page with attribution (R-3 §3.2).
  4. Latency from DART publish to widget ≤ 15 min p95 (architect §2.3).
- **dependencies**: FEAT-02, DART client.
- **sprint_target**: Sprint 2

#### FEAT-14: Securities Transaction Tax Estimator
- **feature_id**: `tax.securities_transaction_est`
- **name**: 증권거래세 Estimator
- **description**: Estimates 0.20% blended transaction tax on KOSPI/KOSDAQ sells (R-3 §6.2).
- **persona_primary**: 3.1
- **value_proposition**: Know true net proceeds before hitting the sell button elsewhere.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. Input: {ticker, proceeds_krw}; Output: {tax_krw, net_proceeds_krw, rate_used}.
  2. Rate table source-of-truth: constants file committed with tax-year date effectivity; update requires PR + code review.
  3. Disclaimer: "Estimation only — confirm with 세무사 for actual filing."
  4. Gate ensures output phrased as information, not "sell X to save Y".
- **dependencies**: Gate.
- **sprint_target**: Sprint 5

#### FEAT-15: Dividend Income Tax Tracker + 금융소득종합과세 Threshold Alert
- **feature_id**: `tax.dividend_tracker`
- **name**: Dividend Tax Tracker
- **description**: Year-to-date dividend income; alerts when approaching KRW 20M 금융소득종합과세 threshold (R-1 §4.2, R-3 §6.2).
- **persona_primary**: 3.2 + 3.1
- **value_proposition**: Avoid crossing the threshold without realizing.
- **ui_hint**: widget+palette
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. YTD dividend-income gauge at 50%/75%/90%/100% of KRW 20M.
  2. Alert at 75% and 90% via Notification Center (FEAT-31).
  3. Includes interest-like income (deposits, bonds) if user has logged it; otherwise dividend-only with disclosure.
  4. Output envelope: "you are at KRW 18.3M of 20M threshold" — not "reduce your next dividend payment".
- **dependencies**: FEAT-02, Gate, FEAT-31.
- **sprint_target**: Sprint 5

#### FEAT-16: Overseas Stock Capital Gains Estimator
- **feature_id**: `tax.overseas_cap_gain_estimator`
- **name**: Overseas Cap Gains Estimator (22%)
- **description**: Estimates 22% overseas-stock capital gains tax with KRW 2.5M annual deduction (R-3 §6.2).
- **persona_primary**: 3.1
- **value_proposition**: Top pain point per R-1 §2.2 — tax-season anxiety solved.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. POST `/api/v1/tax/overseas-cap-gain` with `{tax_year, include_unrealized_scenarios}` per architect §3.6 Example 5.
  2. Computes realized gains per FIFO cost basis with transaction-date FX rates (R-1 §4.4).
  3. Applies KRW 2.5M deduction once per year; floors tax at 0.
  4. Optional "what-if realize" scenario mode with explicit "information, not advice" framing.
  5. Downloadable tax-reporting CSV (filing aid) — NOT a completed 신고서.
- **dependencies**: FEAT-08 (FX-aware performance), Gate.
- **sprint_target**: Sprint 5

#### FEAT-17: ISA / IRP Tax Benefit Calculator
- **feature_id**: `tax.isa_irp_benefit`
- **name**: ISA / IRP Benefit Calculator
- **description**: Projects tax benefits of contributions to ISA (개인종합자산관리계좌) and IRP (개인형퇴직연금) accounts (R-3 §6.4).
- **persona_primary**: 3.3 Beginner + 3.2 Optimizer
- **value_proposition**: Bridges beginner understanding to optimizer action.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. Inputs: annual_salary, planned_isa_contribution, planned_irp_contribution, existing_contributions_ytd.
  2. Outputs projected tax savings, including KRW 2M (일반형) / KRW 4M (서민형) ISA allowance + KRW 9M IRP deduction.
  3. Educational framing only: "projected savings", not "you should contribute X".
  4. Links to 국세청 official reference for each rule.
- **dependencies**: Gate.
- **sprint_target**: Sprint 6

#### FEAT-18: Korean ETF Comparison
- **feature_id**: `etf.compare`
- **name**: ETF Comparison
- **description**: Side-by-side compare 2–6 ETFs tracking the same index (KODEX / TIGER / KBSTAR / SOL / ARIRANG) on expense ratio, tracking error, AUM, 1y/3y return (R-1 §2.2).
- **persona_primary**: 3.2 + 3.3
- **value_proposition**: 700+ Korean ETFs exist; this collapses the noise.
- **ui_hint**: palette+form
- **risk_level**: low
- **advisory_risk**: false (comparison ≠ recommendation)
- **license_required**: none
- **data_sources_needed**: [krx_delayed, dart]
- **acceptance_criteria**:
  1. POST `/api/v1/etf/compare` with `{tickers: [2..6]}` per architect §3.6 Example 6.
  2. Matrix view + overlay chart (TradingView Lightweight Charts — R-2 §6.1).
  3. Highlights lowest expense ratio, lowest tracking error (labels only — no "pick this one").
  4. All ETFs must track same underlying index (validation error otherwise).
  5. DART fund-house KIID data shown for each ETF.
- **dependencies**: FEAT-35 (KRX adapter), DART client.
- **sprint_target**: Sprint 6

#### FEAT-19: Benchmark Comparison
- **feature_id**: `analytics.benchmark_compare`
- **name**: Benchmark Comparison
- **description**: Portfolio vs. KOSPI, KOSDAQ, S&P 500 (in KRW), 60/40 blend.
- **persona_primary**: 3.1 + 3.2
- **value_proposition**: Contextual answer to "am I beating the market?"
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. Time-series chart shows rebased-to-100 series for portfolio + selected benchmarks.
  2. S&P 500 benchmark computed in KRW using daily KRW/USD from `fx_rates` — NOT current rate.
  3. Selectable window (1m/3m/YTD/1y/3y/5y).
  4. Values reconcile with FEAT-08 performance numbers.
- **dependencies**: FEAT-08.
- **sprint_target**: Sprint 3

#### FEAT-20: Target Allocation + Drift View
- **feature_id**: `analytics.target_drift`
- **name**: Target Allocation & Drift
- **description**: User declares target allocation per bucket; UI shows drift — purely informational, no prescription (architect §7.6).
- **persona_primary**: 3.2
- **value_proposition**: Makes long-term intent visible.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. User sets targets per bucket (sector, geography, asset class); stored in `target_allocations` (architect §5.2).
  2. Drift shown numerically and visually (bar diff).
  3. Gate enforces no "rebalance to X" phrasing; allowed phrasing: "your US equity allocation is 48%, target 40%, drift +8 pp".
  4. Daily reminder if drift > 5 pp on any bucket — informational notification only.
- **dependencies**: FEAT-09, Gate, FEAT-31.
- **sprint_target**: Sprint 6

### 3.2 Supporting Features (Infrastructure / Compliance — all MVP)

| feature_id | name | ui_hint | risk | advisory_risk | sprint_target |
|------------|------|---------|------|---------------|---------------|
| FEAT-21 `education.kr_tax_qa` | Educational Q&A Chat (non-personalized) | chat | low | **true** | Sprint 6 |
| FEAT-22 `chrome.command_palette` | Command Palette | chrome | n/a | n/a | Sprint 0 |
| FEAT-23 `chrome.chat_drawer` | Chat Drawer shell | chrome | n/a | n/a | Sprint 0 |
| FEAT-24 `auth.kakao_naver_oauth` | Kakao/Naver OAuth + session | auth | high | false | Sprint 0 |
| FEAT-25 `consent.pipa_center` | PIPA Consent Center | form | high | false | Sprint 0 |
| FEAT-26 `export.data_portability` | PIPA Data Export | form | high | false | Sprint 6 |
| FEAT-27 `account.delete` | PIPA Data Deletion / Closure | form | high | false | Sprint 6 |
| FEAT-28 `auth.stepup_kakaocert` | 간편인증 Step-Up | auth | high | false | Sprint 0 |
| FEAT-29 `audit.viewer` | User Audit Log Viewer | palette+form | low | false | Sprint 5 |
| FEAT-30 `portfolio.snapshot_history` | Snapshot history + time-travel | widget+palette | low | false | Sprint 4 |
| FEAT-31 `notification.center` | Notification Center | widget+palette | low | false | Sprint 5 |
| FEAT-32 `disclosure.major_holder_5pct_alert` | 5% 보고 awareness | widget+palette | low | true | Sprint 6 |
| FEAT-33 `admin.kill_switch` | Per-feature kill-switch (admin) | form | high | false | Sprint 0 |
| FEAT-34 `chrome.form_generator` | Schema-driven Form Generator | chrome | n/a | n/a | Sprint 0 |
| FEAT-35 `infra.krx_delayed_adapter` | KRX delayed-15min adapter | infra | n/a | n/a | Sprint 0 |
| FEAT-36 `infra.dart_client` | DART Open API client | infra | n/a | n/a | Sprint 0 |
| FEAT-37 `infra.pag` | Prescriptive-Advice Gate (rule + LLM classifier) | infra | n/a | n/a | Sprint 0 |
| FEAT-38 `account.minor_consent` | Minor-age consent flow (PIPA Art. 22-2) | form | high | false | Sprint 0 |

Each row's acceptance criteria are the skeletal forms enforced by architect §3.6 examples and §7 compliance. Full rows above (FEAT-01..20) are the shippable user-facing product; FEAT-21..38 are the infrastructure + compliance backbone that must land in Sprint 0 (or as cited) to make the user-facing sprints possible.

### 3.3 Post-MVP Backlog (10+)

Per architect §4.1 (post-MVP rows 35–45), R-3 §10.3 reframings, and R-1 §4.6 bonus:

| ID | Feature | License / Trigger |
|----|---------|-------------------|
| POST-01 | Real-time KRX quotes | Koscom commercial license; trigger: MAU > 50K |
| POST-02 | MyData cross-brokerage aggregation | MyData license or partner; trigger: MAU > 20K |
| POST-03 | Rule-based rebalancing suggestions (informational only) | Legal-reviewed templates only |
| POST-04 | Personalized rebalancing prescriptions | 투자자문업 FSCMA registration — Series A+ decision |
| POST-05 | Automated tax-loss harvesting prescriptions | 투자자문업 FSCMA — Series A+ |
| POST-06 | Robo-advisor managed portfolio | Koscom RATB + 투자일임업 license — long-term |
| POST-07 | Community / social portfolio sharing (moderated) | 유사투자자문업 notification if UGC crosses line |
| POST-08 | FnGuide Data Feed integration | Commercial Data Feed contract |
| POST-09 | Crypto holdings (post-2027 tax clarity) | AML heightened per 특정금융정보법 |
| POST-10 | English UI / expat support | GDPR preparedness |
| POST-11 | Mobile native apps (iOS/Android) | Platform store compliance |
| POST-12 | Collaborative portfolio discussion (asset-allocation focus, not stock-picking) | Moderation + ToS + 유사투자자문 hedge |
| POST-13 | Monte Carlo retirement scenarios | Educational framing; no advice |
| POST-14 | Factor exposure analysis | Educational |

---

## 4. Sprint Plan (Sprint 0 + 6 × 2-week Sprints = 14 weeks)

**Assumed team (per §10)**: 2 backend, 2 frontend, 1 DevOps, 1 PM, 0.2 legal counsel retainer. Velocity assumed at ~25 story-points per sprint per full-stack engineer.

### Sprint 0 (2 weeks) — Foundation. **GATING.**

**Goal**: Nothing customer-facing. Ship the skeleton that makes every subsequent sprint safe.

**Scope**:
- Monorepo (Next.js 15 + NestJS 11 + Prisma + TypeScript 5.x per R-2 §8).
- AWS Seoul (ap-northeast-2) VPC + ECS Fargate + RDS PostgreSQL 16 + TimescaleDB + ElastiCache + S3 + KMS (architect §2.4).
- CI/CD: GitHub Actions pipeline with test + lint + SAST + decimal-arithmetic ESLint rule (R-2 §8.2 Risk #9).
- **Feature Registry module** (architect §3) — schema validation, seed script with FEAT-01..38 rows.
- **Prescriptive-Advice Gate skeleton** (architect §7.1) — rule-based stage 1 + LLM classifier stub + audit hook. Fork §10.4(c) starts here.
- OAuth (Kakao + Naver) + session + step-up auth flows (FEAT-24, FEAT-28).
- PIPA Consent Center (FEAT-25) + minor-age branch (FEAT-38).
- Admin kill-switch (FEAT-33).
- Command Palette + Chat Drawer + Form Generator shells (FEAT-22, FEAT-23, FEAT-34).
- DART client (FEAT-36) + KRX delayed adapter (FEAT-35).
- Audit log schema with WORM trigger (architect §5.2).
- **ISMS-P baseline checklist** established; DPO designation deferred until MAU > 10K (architect §7.2).

**Entry criteria**: Legal counsel retainer signed (**[HUMAN REVIEW]** from §11); LLM provider chosen (**[HUMAN REVIEW]**); AWS accounts + Secrets Manager provisioned.

**Exit criteria (demo-able)**:
1. Developer can log in via Kakao, grant consents, land on empty Dashboard.
2. Admin can flip a kill-switch and see a feature grey out.
3. Feature Registry seed script runs clean with all 38 rows.
4. Gate blocks a hand-crafted "sell X" test payload in CI.
5. Audit-log row persists for every auth + consent event.
6. Load test: 100 concurrent users hitting `/api/v1/users/me` p95 < 300 ms.

**Risk**: Scope inflation. Mitigation: feature-flag every user-facing surface OFF; only plumbing exists.

### Sprint 1 (2 weeks) — Manual Portfolio Primitive

**Goal**: A user can add transactions manually and see their portfolio overview.

**Scope**: FEAT-03, FEAT-04 + scaffold of FEAT-01 (static value from manual entries, no live quotes yet).

**Entry**: Sprint 0 exit criteria met.

**Exit (demo-able)**:
1. User adds 5 transactions, sees holdings list + static overview.
2. Audit log captures each mutation.
3. Undo/delete within 5-min window works without step-up; beyond, step-up required.
4. E2E Playwright test: sign up → consent → add 3 transactions → see portfolio value.

**Risk**: Decimal arithmetic bugs. Mitigation: unit-test corpus of 20+ monetary scenarios; ESLint rule blocks raw float math.

### Sprint 2 (2 weeks) — Live Quotes + Overview + Disclosure

**Goal**: The Consolidator's first Aha moment — live-ish portfolio value.

**Scope**: FEAT-01 (live), FEAT-02 (live), FEAT-13 (DART feed).

**Fork starts**: §10.4(b) CSV detection heuristic — rule-based-vs-ML forked; both teams prototype in parallel through Sprint 3.

**Exit (demo-able)**:
1. Dashboard shows live portfolio value refreshing every 60s via WebSocket.
2. Holdings list renders with live quotes (15-min delayed per architect §2.3).
3. Disclosures widget shows last 10 DART filings for user's tickers.
4. WebSocket reconnect tested across network blips.
5. Stale-quote badge appears when `as_of` > 15 min.

**Risk**: KRX delayed-data quality gaps. Mitigation: reconciliation job nightly vs. EOD (architect §11 Risk #5).

### Sprint 3 (2 weeks) — Performance + Allocation + Benchmarks + CSV Import

**Goal**: Answer "how am I actually doing?" with FX-aware math; unlock bulk onboarding via CSV.

**Scope**: FEAT-05 (CSV import), FEAT-08 (true performance), FEAT-09 (sector allocation), FEAT-19 (benchmark compare).

**Fork converges**: §10.4(b) — pick the CSV detector with higher accuracy on the labeled corpus.

**Exit (demo-able)**:
1. User imports a Kiwoom CSV and sees all historical transactions consolidated.
2. Performance widget shows TWR with FX-impact breakdown; numbers match hand-calculated corpus.
3. Allocation pie reacts to sector filter.
4. Benchmark chart overlays KOSPI + portfolio rebased to 100.
5. CSV detection ≥ 95% accuracy on labeled test set.

**Risk**: FX-rate source reliability. Mitigation: BOK + multiple vendor cross-check in ingestion worker.

### Sprint 4 (2 weeks) — Broker APIs (forked) + Advisory-Gated Analytics

**Goal**: First automatic broker sync; introduce advisory-risk features through the Gate.

**Scope**: FEAT-06, FEAT-07 (**forked** — §10.4(a): KIS, Kiwoom, NH in parallel; converge on top-2 by end of sprint), FEAT-10 (concentration), FEAT-11 (risk metrics), FEAT-30 (snapshots for risk metrics).

**Fork converges**: §10.4(a) — MVP anchors = KIS + Kiwoom (highest market share per R-1 §1.2); NH becomes fast-follow in Sprint 5.

**Exit (demo-able)**:
1. User pastes KIS app_key; holdings sync within 30s.
2. Concentration widget outputs information framing; Gate test corpus 100% pass.
3. Risk metrics show Sharpe/Sortino/MDD with confidence-score reflection of snapshot depth.
4. Credential rotation + revocation works.
5. Kill-switch on `analytics.concentration_check` successfully blocks the surface.

**Risk**: Broker ToS interpretation blocker. Mitigation: legal-counsel sign-off **BEFORE** Sprint 4 starts (**[HUMAN REVIEW]**).

### Sprint 5 (2 weeks) — Tax Engine + Dividend + Notifications + NH adapter + Audit viewer

**Goal**: Deliver the tax pain-killer that unlocks paid conversion.

**Scope**: FEAT-14, FEAT-15, FEAT-16 (tax engine trio), FEAT-12 (dividend calendar), FEAT-31 (notifications), FEAT-29 (audit viewer), FEAT-07 NH adapter fast-follow.

**Fork §10.4(d) closes**: intent-classifier vs. retrieval-augmented dispatch for Chat Drawer — pick winner by Sprint 5 end.

**Exit (demo-able)**:
1. User runs overseas-gains estimator for 2025 tax year and receives tax CSV.
2. Dividend tracker alerts at 75% of KRW 20M threshold.
3. Ex-date notification fires T-2 for next dividend.
4. Audit viewer shows user-scoped history with Gate decisions.
5. NH broker sync works end-to-end.

**Risk**: Tax rule ambiguity for 2026 separate-taxation regime. Mitigation: keep feature behind flag pending gazette details (R-3 §6.2).

### Sprint 6 (2 weeks) — Beginner Persona + Target Drift + ETF Compare + Rights + 5% + Launch Readiness

**Goal**: Close the 3.3 Beginner persona gap; finalize PIPA rights; compliance dry-run.

**Scope**: FEAT-17 (ISA/IRP), FEAT-18 (ETF compare), FEAT-20 (target drift), FEAT-21 (educational Q&A chat), FEAT-26 (data export), FEAT-27 (account delete), FEAT-32 (5% alert).

**Fork §10.4(e) closes**: TWR-vs-MWR presentation choice finalized.

**Exit (demo-able)**:
1. Beginner user lands, chats "what is ISA?", receives educational answer through Gate.
2. ETF compare renders 3 KODEX-vs-TIGER rows.
3. Full PIPA data export produces signed S3 URL with JSON+CSV bundle.
4. Account-delete flow triggers retention-clock scheduled worker.
5. Compliance Checklist (§7 below) at ≥ 90% — **[HUMAN REVIEW] launch go/no-go**.
6. Red-team pass on Gate with 500+ curated prompts; < 1% false-negative.

**Risk**: Compliance gate blocks launch. Mitigation: weekly checklist review from Sprint 4 onward.

### Sprint-Plan Summary

```
Week 1-2   : Sprint 0 — foundation + Gate + Feature Registry
Week 3-4   : Sprint 1 — manual transactions
Week 5-6   : Sprint 2 — live quotes + DART
Week 7-8   : Sprint 3 — performance + CSV + allocation + benchmark
Week 9-10  : Sprint 4 — broker APIs (forked) + advisory-gated analytics
Week 11-12 : Sprint 5 — tax engine + dividend + notifications
Week 13-14 : Sprint 6 — beginner + drift + PIPA rights + launch readiness
```

### Parallelization Map (per architect §10.5)

| Concurrent Stream | Owner | Sprints |
|-------------------|-------|---------|
| Backend handlers (portfolio, analytics, tax, etf) | Backend 1 + 2 | 1–6 |
| Frontend widgets + palette + chat | Frontend 1 + 2 | 1–6 |
| Broker adapters (KIS / Kiwoom / NH) | Rotating | Sprint 4 (forked) |
| DART client + KRX adapter (independent of broker adapters) | DevOps + Backend | Sprint 0–2 |
| Gate rule-corpus build-out | Backend + legal counsel | Continuous |
| ISMS-P evidence collection | DevOps + PM | Continuous |

---

## 5. DB Schema Finalization

**Authoritative source**: architect §5.1 ERD + §5.2 notes + §5.4 Redis patterns.

### 5.1 Migration Order (FK dependency-correct)

1. `users`
2. `consents` (FK → users)
3. `minor_consents` (FK → users)
4. `portfolios` (FK → users)
5. `tickers` (independent master)
6. `currency_pairs` (independent master)
7. `broker_credentials` (FK → users)
8. `holdings` (FK → portfolios, logical FK → tickers)
9. `transactions` (FK → portfolios, holdings) — **partition by RANGE(executed_at) monthly** per architect §5.2
10. `csv_imports` (FK → users)
11. `portfolio_snapshots` (FK → portfolios) — TimescaleDB hypertable, weekly chunks
12. `target_allocations` (FK → portfolios)
13. `feature_registry` (independent — seed with FEAT-01..38)
14. `audit_log` (FK → users, logical FK → feature_registry) — **partition by RANGE(occurred_at) monthly**, WORM trigger rejecting UPDATE/DELETE
15. `stock_prices` — hypertable, daily chunks, compression after 7 days
16. `fx_rates` — hypertable, daily chunks
17. `corporate_actions` (logical FK → tickers)

### 5.2 Seed Data (Sprint 0 exit gate)

- `feature_registry`: 38 rows (FEAT-01..38) inserted via versioned migration; subsequent features added via migration only (never runtime insert except admin tool).
- `tickers`: initial load of KOSPI 200 + KOSDAQ 150 + top 100 US tickers with WICS + GICS classification.
- `currency_pairs`: KRW/USD, KRW/JPY, KRW/EUR, KRW/CNY, KRW/HKD.
- Tax-rule constants (non-DB): committed as TypeScript const tables (`tax-rules-2026.ts`), not in DB — easier legal audit.

### 5.3 Index Strategy Additions (beyond architect §5.2)

| Table | Index | Rationale |
|-------|-------|-----------|
| `holdings` | UNIQUE (portfolio_id, ticker, exchange) | Enforces position uniqueness |
| `transactions` | (portfolio_id, executed_at DESC) | Hot path for performance calc |
| `transactions` | (source, source_ref) | Dedupe for broker sync (FEAT-07) |
| `audit_log` | (user_id, occurred_at DESC) | User-scoped audit viewer (FEAT-29) |
| `audit_log` | (feature_id, occurred_at DESC) | Admin investigations |
| `feature_registry` | (status, category) | Dashboard fetch |
| `consents` | (user_id, consent_type, granted) | Gate invocation check |
| `stock_prices` | time_bucket index implicit via TimescaleDB | Standard |
| `fx_rates` | (base, quote, time DESC) | Transaction-date lookup for FEAT-08 |

### 5.4 Retention & Partition Pruning

- `transactions`: monthly partitions; ≥ 7y retained for tax audit (National Tax Basic Act).
- `audit_log`: monthly partitions; access logs 1y, PII access/provision 3y, financial records 5y per R-3 §7.4. Automated pruning worker reads retention policy from `feature_registry.metadata.retention`.
- `stock_prices`: TimescaleDB compression after 7 days; no aggressive pruning (historical data is cheap to compress).
- `portfolio_snapshots`: compression after 30 days; retained indefinitely.

---

## 6. API Contract Finalization

**Authoritative**: architect §6.1–§6.5. ADD: 10 representative endpoints in OpenAPI-style detail below.

### 6.1 Authentication Flow

```
1. GET /api/v1/auth/oauth/kakao         → 302 to Kakao
2. Kakao → GET /api/v1/auth/oauth/kakao/callback?code=...
   → create-or-get user (users table)
   → if is_minor: 302 /consent/minor-guardian (FEAT-38)
   → else: 302 /consent/initial (FEAT-25)
3. POST /api/v1/consents (user grants personal_info + credit_info)
4. Session cookie (HttpOnly, Secure, SameSite=Lax) stored → Redis `sess:{sid}` 30-min sliding
5. For high-risk_level feature: POST /api/v1/auth/stepup → challenge via Kakao Cert → on success, `stepup:{userId}:{nonce}` TTL 2 min
```

### 6.2 Error Taxonomy

| Code | HTTP | Meaning |
|------|------|---------|
| `AUTH_REQUIRED` | 401 | No session |
| `STEPUP_REQUIRED` | 403 | Session OK, step-up required for this feature |
| `CONSENT_MISSING` | 403 | Required consent not granted (feature.consent_required) |
| `KILL_SWITCH_ON` | 503 | `feature_registry.kill_switch = true` |
| `RATE_LIMITED` | 429 | Redis counter exceeded |
| `GATE_REFUSED` | 403 | Prescriptive-Advice Gate refused output |
| `VALIDATION_FAILED` | 400 | Zod input_schema failure — details per field |
| `UPSTREAM_UNAVAILABLE` | 502 | Broker / DART / KRX circuit-breaker open |
| `STALE_DATA` | 200 + header X-Stale: true | Quote > 15 min old — render with badge |

### 6.3 OpenAPI-Style Contracts (10 endpoints)

**(1) POST `/api/v1/portfolios/{id}/transactions`** (FEAT-03)

```yaml
request:
  body: { ticker, exchange, type, quantity, price_krw, fx_rate?, fee_krw?, executed_at }
  required: session + consent(personal_info)
response 201:
  { data: { transaction_id, holding_id, portfolio_snapshot_as_of }, audit_id, gate: { triggered: false } }
errors: 400 VALIDATION_FAILED, 429 RATE_LIMITED
rate_limit: 20/min, 500/day
```

**(2) POST `/api/v1/portfolios/{id}/csv-import`** (FEAT-05)

```yaml
request:
  body: { broker, file_ref, mapping_overrides? }
  required: session + step-up + consent(personal_info, credit_info)
response 202:
  { data: { import_id, status: "queued" }, audit_id }
errors: 400, 403 STEPUP_REQUIRED, 429
rate_limit: 3/min, 30/day
```

**(3) POST `/api/v1/accounts/broker-credentials`** (FEAT-06)

```yaml
request:
  body: { broker, app_key, app_secret, account_alias? }
  required: session + step-up + consent(personal_info, credit_info)
response 201:
  { data: { credential_id, verified: true }, audit_id }
errors: 400 (key rejected by broker), 403 STEPUP_REQUIRED
rate_limit: 3/min, 10/day
```

**(4) POST `/api/v1/accounts/broker-credentials/{id}/sync`** (FEAT-07)

```yaml
request: none
response 200:
  { data: { transactions_added, holdings_updated, as_of }, audit_id, gate: { triggered: false } }
errors: 502 UPSTREAM_UNAVAILABLE
rate_limit: 10/hour
```

**(5) GET `/api/v1/portfolios/{id}/overview`** (FEAT-01)

```yaml
response 200:
  { data: { total_value_krw, day_pnl_krw, total_pnl_krw, as_of, positions_count }, audit_id }
  header X-Stale: true | false
rate_limit: 60/min
```

**(6) GET `/api/v1/analytics/performance`** (FEAT-08)

```yaml
query: { portfolio_id, window?: "1m"|"3m"|"ytd"|"1y"|"3y"|"5y" }
response 200:
  { data: { twr_pct, mwr_pct, capital_gain_pct, dividend_pct, fx_impact_pct, fee_drag_pct, by_position: [...] },
    confidence: 0.95, sources: [...], audit_id, gate: { triggered: false } }
rate_limit: 30/min
```

**(7) GET `/api/v1/analytics/concentration`** (FEAT-10) — **Gate ON**

```yaml
query: { portfolio_id }
response 200:
  { data: { single_name_top5: [...], sector_pct: {...}, geo_pct: {...}, heuristic_threshold: 0.10 },
    advisory_notice: "본 정보는 투자 자문이 아닙니다. 투자 판단은 본인의 책임입니다. / This is information, not investment advice...",
    confidence: 0.9, audit_id, gate: { triggered: true, decision: "allow" } }
rate_limit: 30/min
```

**(8) POST `/api/v1/tax/overseas-cap-gain`** (FEAT-16) — **Gate ON**

```yaml
request: { tax_year, include_unrealized_scenarios?: boolean }
response 200:
  { data: { realized_gain_krw, deduction_applied_krw, tax_owed_krw, filing_csv_url? },
    advisory_notice: "Estimation only — consult 세무사 for filing. / 추정치입니다...",
    audit_id, gate: { triggered: true, decision: "allow" } }
rate_limit: 10/min
```

**(9) POST `/api/v1/export/me`** (FEAT-26) — PIPA right

```yaml
request: { format: "json" | "csv" }
required: session + step-up
response 202:
  { data: { export_id, status: "queued" }, audit_id }
# async worker produces signed S3 URL valid 1 hour; user notified via FEAT-31
rate_limit: 1/min, 5/day
```

**(10) WebSocket `/ws` subscribe to quotes + portfolio updates**

```yaml
connect: session cookie
subscribe: { type: "subscribe", room: "quotes:KRX:005930" } | { type: "subscribe", room: "portfolio:{portfolio_id}" }
events:
  quote_tick: { ticker, exchange, price, as_of }
  portfolio_revaluation: { portfolio_id, total_value_krw, as_of }
limits: 10 subscriptions/user
```

### 6.4 Response Envelope (architect §6.2, restated)

All responses return `{ data, advisory_notice, confidence, sources, audit_id, gate, errors? }`. Clients MUST render `advisory_notice` prominently when present.

---

## 7. Compliance Checklist (Shipping Gates)

This is the **GO/NO-GO sign-off list**. MVP launches only at ≥ 90% green. Authoritative reference: architect §7.

| # | Item | Owner | Blocking Sprint | Status (P-1 cut) | Evidence Required |
|---|------|-------|-----------------|------------------|-------------------|
| **PIPA** | | | | | |
| 1 | Consent Center UX (personal_info, credit_info, cross_border, marketing, minor_guardian) | Frontend + Legal | S0 | design-only | Screenshots + legal sign-off memo |
| 2 | Retention clocks configured (30d user-delete; 1y access-log; 3y PII access-log; 5y financial) | Backend + DevOps | S0 | pending | Scheduled worker + retention table + runbook |
| 3 | DPO designation letter | Founder | S5 (pre-launch) | not-started | Contract + registered designation |
| 4 | ISMS-P roadmap doc with 50K-user trigger | PM + DevOps | S6 | not-started | Roadmap doc + KISA pre-assessment booking |
| 5 | Breach-notification runbook (72h SLA to PIPC) | DevOps + Legal | S6 | not-started | Tested tabletop exercise |
| 6 | Data-subject-rights workflows: export (FEAT-26), deletion (FEAT-27) | Backend | S6 | pending | E2E test + legal review |
| 7 | PIPA 10% penalty-ceiling awareness (effective 2026-09-11 per verification report Finding #1) | Legal | S6 | noted | Risk-register entry |
| 8 | Minor-age consent flow (PIPA Art. 22-2) implemented | Backend | S0 | in design | E2E test + legal review of verification method **[HUMAN REVIEW]** |
| **Advisory Ceiling** | | | | | |
| 9 | Prescriptive-Advice Gate rule-based classifier (stage 1) | Backend | S0 | in design | 50 forbidden + 50 permitted corpus tests pass |
| 10 | Prescriptive-Advice Gate LLM classifier (stage 2) | Backend | S0–S3 | fork §10.4(c) | 500-prompt CI corpus; false-negative < 1% |
| 11 | Gate audit-log integrity (WORM) | Backend | S0 | pending | Trigger-level test + schema review |
| 12 | Quarterly red-team of Gate | Legal + Backend | S6 recurring | not-started | Runbook + test corpus versioning |
| 13 | Disclaimer text (KR + EN) legally reviewed | Legal | S2 | draft | Legal memo signed |
| 14 | Per-feature kill-switch tested | DevOps | S0 | in design | Kill-switch flip E2E test |
| **AML / 특정금융정보법** | | | | | |
| 15 | Scope determination: MVP not in AML scope (no funds custody, no trades) | Legal | S0 | **[HUMAN REVIEW]** | Counsel memo |
| 16 | Watchlist-screening hooks in AuthModule (deferred) | Backend | Post-MVP | deferred | — |
| **Broker ToS** | | | | | |
| 17 | KIS ToS review — user-credential flow permitted | Legal | S3 | **[HUMAN REVIEW]** | Counsel memo |
| 18 | Kiwoom ToS review — same | Legal | S3 | **[HUMAN REVIEW]** | Counsel memo |
| 19 | NH ToS review — same | Legal | S4 | **[HUMAN REVIEW]** | Counsel memo |
| 20 | eBest ToS review — same | Legal | Post-MVP | deferred | — |
| **Data Residency** | | | | | |
| 21 | All PII in ap-northeast-2 verified | DevOps | S0 | in design | AWS Config rule + architecture review |
| 22 | Third-party SaaS allowlist — Korean region only | DevOps | S0 | in design | Signed data-processing addenda |
| 23 | Self-hosted error tracking (Sentry / GlitchTip in Seoul) | DevOps | S0 | not-started | Deployment + test |
| **Encryption** | | | | | |
| 24 | AES-256 at rest (RDS + S3 + ElastiCache) via KMS | DevOps | S0 | pending | CMK deployed + rotation policy |
| 25 | TLS 1.3 in transit (ACM + ALB) | DevOps | S0 | pending | TLS scan A+ |
| 26 | Envelope encryption for broker credentials | Backend | S4 | pending | Unit test + KMS access audit |
| 27 | No Resident Registration Number collected | Backend + Legal | S0 | confirmed by design | Schema review |
| **Audit** | | | | | |
| 28 | Audit-log WORM (PG trigger rejecting UPDATE/DELETE) | Backend | S0 | in design | Trigger test + migration |
| 29 | Feature-level audit coverage for every `advisory_risk=true` feature | Backend | continuous | covered by Gate | Query of audit_log for each gate-on feature |

**Launch go/no-go gate**: **[HUMAN REVIEW]** at Sprint 6 exit — ≥ 90% checklist green (i.e., ≥ 27 of 29 items signed off with evidence) AND Gate red-team false-negative < 1% AND all [HUMAN REVIEW] items resolved.

---

## 8. Data Contracts

### 8.1 DART Open API → Internal Domain Model

```
DART response (opendart.fss.or.kr)
  { corp_code, rcept_no, corp_name, report_nm, rcept_dt, flr_nm, rm, ... }
↓ DartOpenApiClient.normalize()
Domain model: Disclosure
  { id (rcept_no), ticker (via corp_code → tickers), published_at, type (MAJOR|PERIODIC|EVENT), title, source_url, lang: "ko" }
```

- Ingestion cadence: 15-min poll (architect §9.1).
- Mapping table: DART `report_nm` → our `type` enum — maintained in `dart-mapping.ts`.
- Caching: Redis 15-min for list endpoints, 24h for static filings.

### 8.2 KRX Delayed-15min → Internal Price Model

```
KRX open-data / third-party delayed feed
  { isin_or_ticker, ohlcv, as_of (kst) }
↓ KrxAdapter.normalize()
stock_prices hypertable
  { time, ticker, exchange, open, high, low, close, volume, source: "krx_delayed" }
```

- UI latency semantic: every widget consuming this data renders `as_of` visibly; when `now - as_of > 15min` → X-Stale banner (architect §2.3 Data Freshness NFR).
- Real-time tier upgrade (POST-01) is an adapter-level config change; no UI rewrite.

### 8.3 Broker API (Generic → per-broker)

```
interface BrokerAdapter (architect §9.3)
  authenticate(credentials) → session_token
  getHoldings() → Holding[]
  getTransactions(dateRange) → Transaction[]
  getOrderHistory(dateRange) → Order[]   // read-only; no place-order method exists at type level
  refreshToken() → session_token
```

- **KisAdapter**: uses KIS Developers REST + WebSocket per R-2 §4.
- **KiwoomAdapter**: uses new Kiwoom REST (not legacy OCX — cross-platform only).
- **NhQvAdapter**: NH QV Open API.
- **EbestAdapter**: eBest Open API (deferred post-MVP).
- Each adapter owns its rate-limit budget and circuit-breaker per user namespace (architect §9.5).

### 8.4 CSV Import (per-broker detection + normalization)

Supported MVP formats (architect §9.4):

| Broker | Detection signal (header) | Column map (examples) |
|--------|---------------------------|------------------------|
| Kiwoom | "체결일자","매매구분","종목번호","수량","단가" | kiwoom-map |
| Samsung (POP) | "거래일자","매매유형","종목코드","거래수량","거래단가" | samsung-map |
| NH (Namoo) | "거래일자","구분","종목코드","수량","가격" | nh-map |
| Mirae Asset | "약정일자","거래구분","종목코드","주수","단가" | mirae-map |
| KB | "거래일","거래구분","종목코드","수량","단가" | kb-map |
| Generic | user-maps columns interactively | generic-map |

**Normalization rules**:
- Date parsing: try `YYYYMMDD`, `YYYY-MM-DD`, `YYYY/MM/DD` in order.
- Transaction-type mapping: `매수`|`buy` → `buy`; `매도`|`sell` → `sell`; `배당금`|`dividend` → `dividend`; `주식병합/액면분할` → `split`; `유상증자/무상증자` → `rights`.
- FX: if price column is foreign currency, require FX column OR fall back to transaction-date FX via `fx_rates`.
- Unit: decimal.js everywhere; reject rows with non-numeric quantity/price.
- Chronology: rows sorted by executed_at ASC before computing avg cost updates.
- Error-report granularity: per-row with line number + reason.

### 8.5 FX Rate Source

- Primary: Bank of Korea (BOK) daily mid-rate.
- Secondary: broker API-supplied FX (used when BOK not yet available for current date).
- Cross-check: if primary and secondary diverge > 0.5%, alert DevOps.

---

## 9. Acceptance Criteria per Phase (Downstream Inputs)

### 9.1 For P-2 (Implementation Roadmap)

**Locked inputs from this P-1 output** (P-2 may re-sequence within these bounds but not violate them):
1. 20 MVP features (§3.1) with stable `feature_id`s.
2. 6-sprint cadence (§4) with Sprint 0 pre-requisite.
3. Compliance checklist (§7) as hard gate for launch.
4. Team assumptions (§10).
5. Fork points (§4 references architect §10.4 a–e).
6. OpenAPI contracts (§6.3) as backend-frontend integration contract.

**What P-2 produces**: detailed per-sprint backlog (story-level), fork management cadence, user-acceptance tests, resource allocation per feature, review meeting cadence.

### 9.2 For P-3 (Risk Assessment)

**Architect §11 risks requiring deeper treatment in P-3**:
1. Risk #1 Advisory Ceiling violation — highest impact; needs FMEA + quarterly red-team budget.
2. Risk #3 PIPA tightening — needs fine-exposure scenario model under both 3% and 10% ceilings.
3. Risk #4 Broker ToS change — needs contingency plan per broker.
4. Risk #5 Data accuracy drift — needs operational runbook.
5. Risk #9 JS floating-point leak — needs regression-test corpus spec.
6. Risk #11 Cross-border transfer leak — needs SaaS audit cadence.

**P-3 ADDs to risk register** (planning-specific risks in §12 below): sprint-velocity miscalibration, third-party API unavailability, legal-counsel delay, Gate false-negatives, Feature Registry schema evolution pain.

### 9.3 For I-1 (Scaffolding — TDD-first)

**Tests-first modules** (I-1 must write failing tests before impl per CLAUDE.md absolute rule 3 / TDD enforcer):
1. `FeatureRegistryModule`: schema validation unit tests (38 rows valid; malformed row rejected); seed script integration test.
2. `PrescriptiveAdviceGateInterceptor`: 50 forbidden + 50 permitted unit tests; Gate decision type-safe.
3. `AuditLogService`: WORM test (UPDATE/DELETE rejected at DB level); redaction test.
4. `AuthModule`: OAuth callback test (Kakao mocked); step-up challenge test; session rotation on privilege change.
5. `KmsEnvelopeEncryption`: round-trip test with CMK rotation.
6. `DecimalArithmetic` rule: ESLint custom-rule test blocking `+` on monetary columns.
7. `ConsentLedger`: granularity test (revoke marketing does not revoke personal_info); version-retention test.
8. `RateLimitInterceptor`: Redis sliding-window test.
9. `MinorConsentFlow`: under-14 path; guardian 간편인증 mock; hash-not-plaintext test.
10. `KillSwitch`: flip a feature_id → next request 503.

### 9.4 For I-2 (Dashboard + Data Integration)

**Minimum deliverables** per architect §10.2:
- Widget Slots for FEAT-01, FEAT-02, FEAT-13 (minimum 3; preferably all Sprint 1–3 widgets).
- Command Palette lists all 38 Feature Registry entries filtered by current user's consents + kill-switch state.
- Chat Drawer skeleton can invoke `low` and `mid` risk_level features (chat_access true); `high` features refused at UI layer (defense-in-depth, even though backend Gate also refuses).
- DART client feeds FEAT-13.
- KRX delayed adapter feeds FEAT-01/02.
- CSV importer (FEAT-05) working for Kiwoom at minimum.
- Broker credential flow (FEAT-06) working for at least KIS (Sprint 4 output).

### 9.5 For I-3 (Analytics + Reporting)

- FEAT-08 (performance), FEAT-09 (sector), FEAT-10 (concentration), FEAT-11 (risk metrics), FEAT-14..17 (tax), FEAT-18 (ETF), FEAT-19 (benchmark), FEAT-20 (target drift).
- All `advisory_risk=true` features pass through Gate in production wiring.
- Unit-test corpus for monetary and tax arithmetic ≥ 95% line coverage.
- TimescaleDB snapshot generation job runs daily; test verifies ≥ 30-day cold-start path.

### 9.6 For I-4 (Integration / Deploy)

- **Environment matrix**: dev (single AZ, no multi-AZ RDS) / staging (multi-AZ; masked-PII seed) / prod (multi-AZ + backups + KMS + WAF + GuardDuty).
- **Deployment checklist**:
  1. Zero-downtime ECS rolling deploy (2 task minimum).
  2. DB migrations executed pre-deploy via CI job (Prisma migrate deploy).
  3. Gate test corpus ≥ 500 prompts passing.
  4. Load test: 10,000 concurrent WebSocket connections (architect §2.3 NFR).
  5. Chaos test: kill one AZ → RDS failover < 5 min.
  6. Security scan: SAST + dependency audit + secrets scan clean.
  7. PIPA compliance checklist ≥ 90%.
  8. Kill-switch runbook drilled.
  9. Rollback plan tested (previous ECS task definition + DB migration reversibility).
  10. DNS cutover + CDN cache purge rehearsed.

---

## 10. Resource & Access Requirements

### 10.1 Headcount (12-week MVP assumption)

| Role | FTE | Notes |
|------|-----|-------|
| Backend engineer (NestJS/TS) | 2 | One Gate + auth specialist; one portfolio/analytics specialist |
| Frontend engineer (Next.js 15) | 2 | One chrome (palette/chat/form-gen); one widgets |
| DevOps / SRE | 1 | AWS Seoul + CI/CD + KMS + observability |
| Product manager | 1 | Sprint planning + user research + compliance liaison |
| Legal counsel (retainer) | 0.2 | Fintech boutique preferred per verification report Finding #3 |
| Designer (0.5 FTE) | 0.5 | Widget + form-gen + chat drawer UX; outsource if constrained |

### 10.2 Access / Accounts Needed Before Sprint 0

- **AWS Seoul (ap-northeast-2)**: account + KMS + Secrets Manager + Route 53 + Certificate Manager.
- **GitHub**: org + Actions minutes + branch protection.
- **DART API key**: register on opendart.fss.or.kr (free).
- **KRX open-data portal**: register.
- **Broker developer portal registrations**: KIS (apiportal.koreainvestment.com), Kiwoom (openapi.kiwoom.com), NH QV, eBest — needed to verify user-credential flow during Sprint 4.
- **Kakao Developers** + **Naver Developers**: OAuth client registration.
- **간편인증 vendor accounts**: Kakao Cert, Naver Cert, PASS, Toss — at least two for redundancy.
- **Legal counsel retainer** (**[HUMAN REVIEW]**): fintech boutique recommended at KRW 10–20M initial + KRW 5–10M/month ongoing per R-3 §10.4 corrected by verification report Finding #3.
- **ISMS-P consultant** (engagement deferred until Sprint 5 pre-audit readiness tasks).
- **LLM provider API keys** (per Open Question 2 answer below; recommended: Claude + HyperCLOVA X dual-track for MVP).
- **Self-hosted Sentry/GlitchTip** VM in Seoul (data residency).
- **Grafana + Prometheus** (self-hosted) — start with CloudWatch, add Grafana at Sprint 4.

### 10.3 Budget Envelope (12-week MVP)

| Line item | Estimate |
|-----------|----------|
| Legal counsel (retainer + memos for 3 brokers + MyData + Gate disclaimers) | KRW 50–80M (KRW 15–40M big-law memo ranges + 6 months × KRW 5–10M ongoing per verification report Finding #3) |
| AWS Seoul (ECS Fargate + RDS + ElastiCache + S3 + KMS + data egress) | KRW 4–8M/month → KRW 12–24M for MVP window |
| LLM API (Gate classifier + Chat Drawer) — see §13 Open Q2 answer | KRW 3–10M/month initially (scales with users) |
| ISMS-P pre-audit consultant (partial engagement) | KRW 5–10M |
| 간편인증 vendor integration fees | KRW 2–5M setup + per-auth fees |
| Headcount (6 FTE × 3 months, KR market rates) | KRW 180–270M (rough — depends on seniority) |
| Observability (self-hosted Sentry + Grafana Cloud free tier) | KRW 1–2M/month |

### 10.4 Tools

| Tool | Purpose | Cost |
|------|---------|------|
| Linear | Sprint backlog | ~$8/user/mo |
| Figma | Design | $15/editor/mo |
| Self-hosted Sentry | Error tracking (data residency) | Server cost only |
| Grafana + Prometheus | Metrics | Free self-hosted |
| GitHub | Code + CI/CD | $4/user/mo |
| Notion | Docs + compliance runbook | $10/user/mo |
| Slack | Team chat | $8/user/mo |

---

## 11. Human Review Points

Each item below must be RESOLVED by the named role by the named deadline, or the dependent sprint BLOCKS.

| # | Decision | Deciding Role | Deadline | Dependency |
|---|----------|---------------|----------|------------|
| HR-01 | **LLM provider selection** for Gate classifier + Chat Drawer (recommendation §13 Open Q2) | Founder + CTO | Before Sprint 0 start | Sprint 0 Gate classifier + Chat Drawer work |
| HR-02 | **Legal counsel firm selection + retainer engagement** | Founder | Before Sprint 0 start | Compliance checklist sign-offs |
| HR-03 | **Broker-API ToS interpretation** for user-credential flow (KIS, Kiwoom, NH) | Legal counsel | By end of Sprint 3 | Sprint 4 broker adapters |
| HR-04 | **MyData partner vs. self-license trigger metrics** (recommendation §13 Open Q3) | Founder + Investor | Before Sprint 0 start (trigger-definition only); partner outreach begins Sprint 4 | Post-MVP roadmap |
| HR-05 | **Real-time KRX data licensing** go/no-go trigger (e.g., MAU > 50K) | Founder + CTO | During Sprint 6 | Post-MVP |
| HR-06 | **MVP launch go/no-go** at Sprint 6 exit based on compliance checklist ≥ 90% | Founder + Legal + PM | End of Sprint 6 | Launch |
| HR-07 | **Minor-age verification method acceptability** (guardian 간편인증 + e-sig) | Legal counsel | By end of Sprint 0 | FEAT-38 implementation |
| HR-08 | **AML scope determination memo** (MVP not in 특정금융정보법 scope) | Legal counsel | By end of Sprint 0 | Checklist item #15 |
| HR-09 | **Advisory disclaimer text (KR + EN)** legally reviewed | Legal counsel | By end of Sprint 2 | FEAT-10, FEAT-14..16, FEAT-20 launch |
| HR-10 | **DPO designation letter** (required pre-launch at > 10K MAU trajectory) | Founder | By end of Sprint 5 | Pre-launch |
| HR-11 | **Sprint-0 exit sign-off** (skeleton quality bar) | Tech Lead + PM | End of Sprint 0 | Sprint 1 start |
| HR-12 | **Gate red-team pass** (false-negative < 1% on 500+ corpus) | Legal + CTO | End of Sprint 6 | Launch |

**Top 5 pre-Sprint-0 blockers** (subset of above): HR-01, HR-02, HR-04, HR-07, HR-08. If any of these five are not resolved when Sprint 0 starts, Sprint 0 begins PARTIALLY (skeleton without Gate LLM classifier; without minor-consent path; without AML scope memo).

---

## 12. Risk Register (Planning / Execution Augmentation)

**Consolidates** architect §11 risks + ADDS planning-specific risks:

| # | Risk (NEW = added by planning-lead) | Probability | Impact | Mitigation Owner | Sprint-level Mitigation |
|---|-------------------------------------|-------------|--------|-------------------|--------------------------|
| 1 | Advisory Ceiling violation (architect #1) | Medium | Critical | Legal + Backend | Gate red-team each sprint; kill-switch tested S0 |
| 2 | MyData decision trap (architect #2) | Medium | High | Founder + PM | Partner outreach starts S4; gated feature flag |
| 3 | PIPA tightening / 10% ceiling (architect #3) | Medium | Critical | Legal + DevOps | ISMS roadmap doc S6; DPO appt S5 |
| 4 | Broker ToS change (architect #4) | Medium | High | Legal + Backend | Provider-agnostic adapter; CSV fallback always on |
| 5 | Data accuracy drift (architect #5) | Medium | High | Backend + DevOps | Nightly reconciliation job from S3 |
| 6 | Feature Registry schema evolution pain (architect #6) | Low | Medium | Backend | Versioned registry entries; migration-only changes |
| 7 | Real-time data cost escalation (architect #7) | Medium | Medium | Founder + CTO | Deferred; trigger metrics set in HR-05 |
| 8 | Kakao/Naver OAuth outage (architect #8) | Low | High | DevOps | Google OAuth secondary; circuit-breaker |
| 9 | JS floating-point in monetary calc (architect #9) | Medium | High | Backend | ESLint custom rule + PR-blocking test S0 |
| 10 | 5% 보고 exposure (architect #10) | Low | Medium | Legal + Backend | FEAT-32 passive surfacing; clear disclaimer |
| 11 | Cross-border transfer leak via SaaS (architect #11) | Medium | High | DevOps | SaaS allowlist S0; self-hosted Sentry |
| 12 | Minor-age consent gap (architect #12) | Low | Medium | Backend + Legal | FEAT-38; HR-07 sign-off |
| 13 | Gate false-positive (architect #13) | Medium | Medium | Backend | A/B classifiers; observability dashboard |
| 14 | AWS ap-northeast-2 regional outage (architect #14) | Low | High | DevOps | Multi-AZ; RTO 1h/RPO 5min |
| **15** | **NEW: Sprint velocity miscalibration** — estimates optimistic by 20–30% | Medium | Medium | PM | Weekly velocity tracking; Sprint 3 is re-plan checkpoint |
| **16** | **NEW: Third-party API unavailability blocks a sprint** — DART/KRX/broker portal outage | Medium | High | DevOps + PM | Fixture data + mock adapters from S0; sprint-blocking protocol |
| **17** | **NEW: Legal counsel engagement delay** — HR-02/HR-03 pushes past Sprint 3 | Medium | High | Founder | Retainer signed BEFORE Sprint 0; pre-draft memos shared |
| **18** | **NEW: Gate false-negative (prescriptive leaks through)** — would block launch HR-12 | Medium | Critical | Backend + Legal | Fork §10.4(c) resolved by S3; 500-prompt corpus S3; red-team S6 |
| **19** | **NEW: Feature Registry schema-change blast radius** — a breaking change mid-sprint invalidates running E2E tests | Low | Medium | Tech Lead | Additive-only changes mid-sprint; deprecation path; CI contract tests |
| **20** | **NEW: KIS/Kiwoom API concurrent rate-limit exhaustion** during fork Sprint 4 | Medium | Medium | Backend + DevOps | Per-user Redis namespaces; test-account rotation; sandbox calls preferred during dev |
| **21** | **NEW: Design-spec ambiguity at form-generator edges** — complex input_schemas render poorly | Medium | Low | Frontend + PM | Design-first for FEAT-05, FEAT-16; Storybook gallery by S3 |
| **22** | **NEW: Audit-log volume explosion** — WORM partition grows faster than retention planning | Low | Medium | Backend + DevOps | Monthly partitioning S0; compression worker S3; metrics dashboard S4 |

---

## 13. Open Decisions Deferred + Planning-Lead Recommendations

### 13.1 Open Question 1 — Sprint Sequencing & MVP Feature Ordering

**Planning-lead recommendation**: The 6-sprint plan in §4 orders features by (a) lowest regulatory risk first (FEAT-03/04 manual entry — no advisory_risk, no broker ToS dependency), (b) highest Consolidator persona value (R-1 §3.1), then layers Optimizer (3.2) analytics in Sprints 3–4 guarded by the Gate, and finally Beginner (3.3) in Sprint 6.

**Rationale**:
- **Consolidator-first** captures R-1 §2.1 top pain (cross-brokerage consolidation) fastest, de-risking traction narrative.
- **Broker adapters forked in Sprint 4**, not Sprint 1, because (a) they depend on legal ToS sign-off (HR-03), (b) CSV import in Sprint 3 is a functional fallback that covers the consolidation value proposition even if all 3 broker adapters slipped, (c) fork §10.4(a) benefits from the parallel exploration only once the team has shared infrastructure built.
- **Gate-dependent features (FEAT-10, 11, 14–16, 20) concentrated in Sprints 4–5** so the Gate's rule + LLM classifier hybrid (fork §10.4(c)) has Sprints 0–3 to harden before carrying revenue-critical surfaces.
- **Beginner features (FEAT-17, 21) in Sprint 6** because Beginner conversion is slower and doesn't block Consolidator launch.

**Alternative considered**: Broker-API-first (Sprint 1 FEAT-06/07) to maximize "wow" factor. Rejected because it binds the entire MVP schedule to legal-counsel timeline (HR-03) and any broker ToS change could stall Sprint 1.

### 13.2 Open Question 2 — LLM Provider for Chat Drawer + Prescriptive-Advice Gate Classifier

**Planning-lead recommendation**: **HyperCLOVA X (Naver) as primary for the MVP Gate classifier + Chat Drawer, with Claude (Anthropic) as secondary evaluator in the Gate pipeline**. Abstract both behind `LlmProvider` interface (fork §10.4(c) evaluates).

**Decision matrix**:

| Axis | Claude (Anthropic) | OpenAI (GPT-4/5-class) | HyperCLOVA X (Naver) | Upstage Solar / KORani |
|------|---------------------|--------------------------|-----------------------|--------------------------|
| Korean fluency (financial/tax jargon) | High (trained on Korean; not native-Korean company) | High | **Native — Korean-first** | Korean-competitive |
| Reasoning quality (complex multi-step) | **Best-in-class** | High | Good; improving | Mid |
| Data residency (PIPA implication — R-3 §2.5) | US-hosted (cross-border transfer required) | US-hosted (cross-border transfer required) | **Korea-hosted** (Naver Cloud Seoul) | Korea-hosted |
| Cost per 1M tokens (approx, 2026) | $3–15 in / $15–75 out | $2.50–10 in / $10–40 out | Competitive Korean pricing | Lowest tier |
| Latency (from Seoul) | ~200–600 ms | ~200–600 ms | **~50–200 ms** | ~100–300 ms |
| Refusal behavior (Advisory-Gate fit) | Strong, Constitutional-AI trained | Moderate — can be jail-broken | Unknown — needs evaluation | Unknown |
| Korean-context safety (won, 투자자문, 세무) | Good | Good | **Native — best Korean law corpus** | Variable |

**Recommendation rationale**:
1. **HyperCLOVA X primary** addresses PIPA cross-border risk (R-3 §2.5 / architect §2.4 data-residency commitment); staying in Korea eliminates a fine-exposure vector worth more than any reasoning-quality gap.
2. **Claude as secondary evaluator** (Gate stage-2 LLM classifier) only on anonymized token-hashes — never user PII — for the ~5% of cases where HyperCLOVA X returns low confidence. Claude's reasoning quality is best-in-class for edge-case compliance decisions.
3. **Fork §10.4(c) evaluates** rule-only vs. rule+HyperCLOVA X vs. rule+HyperCLOVA X+Claude-fallback against a 500-prompt corpus during Sprint 0–3.
4. **Provider abstraction** (`LlmProvider` interface) means the MVP isn't locked in — post-MVP evaluation can swap primary.

**Alternative considered**: Claude-only — rejected primarily for data-residency risk (Kakao Pay KRW 8.3B fine precedent for cross-border data flow — R-3 §2.1) and Seoul latency. OpenAI — rejected for same reason + no decisive advantage over Claude.

### 13.3 Open Question 3 — MyData Partner vs. Self-License Timing

**Planning-lead recommendation**:
1. **MVP (Sprints 0–6)**: user-supplied broker credentials + CSV + manual entry. No MyData (R-3 §4.1 Option C).
2. **Post-MVP (V3, first 6–12 months post-launch)**: MyData B2B partnership. Candidates to evaluate: **Banksalad** (aggregator-heavy, likely most fintech-friendly), **Finda** (credit-focused, securities uncertain), **Toss** (competitor risk — unlikely partner). Evaluate KFTC direct gateway option (openapi.kftc.or.kr).
3. **Self-license trigger** (V4): **MAU ≥ 50,000 AND retention D30 ≥ 40% AND ARR ≥ KRW 2B AND Series A closed** — all four must hold simultaneously. Rationale: KRW 500M capital + 6–18 mo process is only justified once partner rev-share becomes larger than licensing cost AND the company can absorb the regulatory overhead.

**Rationale**:
- R-3 §4.1 Option C is the lowest-risk MVP path; Option D (user-credential broker API) supplements.
- Partner path defers the capital + time cost while preserving aggregation capability post-MVP.
- Self-license trigger metrics are deliberately conservative — MAU alone is insufficient (could be bot/low-retention).

**Alternative considered**: Attempt MyData operator license in parallel with MVP build. Rejected because KRW 500M capital lockup + 6–18 months would dominate all other decisions and delay launch.

### 13.4 Other Open Decisions Deferred to P-2 or Human

| # | Decision | Deferred to | Decision deadline |
|---|----------|-------------|-------------------|
| OD-01 | Koscom RFQ timing | P-2 + HR-05 | Sprint 5 |
| OD-02 | Observability stack commit (CloudWatch-only vs. + Grafana) | P-2 | Sprint 3 (when Grafana added) |
| OD-03 | Admin console build vs. buy | P-2 | Sprint 4 |
| OD-04 | ISMS-P certification target date | P-3 + HR-10 | Sprint 5 |
| OD-05 | Fork §10.4(b) CSV detector winner (rule-based vs. small-ML) | I-2 empirical | End of Sprint 3 |
| OD-06 | Fork §10.4(d) Chat Drawer intent routing | I-2 empirical | End of Sprint 5 |
| OD-07 | Fork §10.4(e) TWR vs. MWR default presentation | User research | End of Sprint 6 |
| OD-08 | 유사투자자문업 notification path (register or stay unregulated) | Legal | End of Sprint 2 |
| OD-09 | Post-MVP rebalancing suggestion templates (rule-based, legally reviewed) | Legal + P-2 successor | Post-MVP |

---

## 14. pACS Self-Assessment

**Overall score: 85 / 100**

| Criterion | Score | Justification |
|-----------|-------|---------------|
| **Clarity of feature specification** | 88 | All 20 MVP features (§3.1) have stable IDs, persona, value prop, ui_hint per architect §3.3, risk_level, advisory_risk flag, license_required, data sources, acceptance criteria (3–5 bullets each), dependencies, sprint target. Entries cite architect §3.6 examples and R-1 persona sections. I-1/I-2 teams could begin coding from these entries alone. Minor deduction: FEAT-21..38 rows use compact form rather than full-entry format, but their acceptance criteria are inherited from architect §3.6 examples and §7 compliance; still actionable. |
| **Completeness of acceptance criteria** | 83 | Every MVP feature has testable criteria (schema, endpoint shape, observable NFR, audit-log row, Gate behavior). Monetary features cite decimal.js + unit-test corpus. Minor deduction: FEAT-12 (dividend calendar) could be more specific about the Korean pre-announcement ex-date quirk edge cases; FEAT-18 ETF comparison lacks specific tracking-error calc methodology. These are refinable in P-2 or I-3 story breakdown. |
| **Sprint-plan realism** | 82 | 6 × 2-week sprints following Sprint 0 is aggressive but achievable for a 6-FTE team given the Feature Registry pattern (architect §3.1) — adding a feature is a registry write + handler. Realistic assumption: 25 story-points/sprint/engineer. Risk: fork §10.4(a) broker adapters in Sprint 4 concurrent with 5 other features is high-variance; mitigated by picking 2 anchors and fast-following NH to Sprint 5. Minor deduction: Sprint 3 carries FEAT-05 + FEAT-08 + FEAT-09 + FEAT-19 which is 4 substantial features and could slip by 1 sprint if decimal.js discipline or CSV detection accuracy underperforms. |
| **Compliance-checklist actionability** | 90 | 29-item checklist (§7) with owner, blocking sprint, status, evidence. Every item is measurable (not "be PIPA-compliant" but "retention clocks configured"). HR-01..12 cross-reference the checklist. Strongest dimension. |
| **Risk-register completeness** | 85 | 14 architect-carried risks + 8 planning-specific risks (§12 Risk #15–22). Each with probability × impact, owner, sprint-level mitigation. Minor deduction: no quantitative fine-exposure model for PIPA 3%/10% scenarios — that's P-3's job per §9.2. |
| **Handoff readiness for P-2 and P-3** | 85 | §9 enumerates the locked inputs for P-2 and the architect-§11 items requiring P-3 deepening. Fork points cited; resource/budget envelopes given. For I-1..I-4, §9.3–9.6 spell out test-first modules, widget minimums, analytics coverage, environment matrix. Minor deduction: Sprint-0 exit criteria (HR-11) could be more granular at the module level; belongs to P-2 detailed backlog. |

**Areas where score could improve with additional scope (beyond this synthesis)**:
- Full OpenAPI YAML for all 38 endpoints (not just 10) (+2 points Clarity + Handoff).
- Per-feature Playwright E2E scenario names (+2 points Completeness).
- Quantitative fine-exposure scenario model (+1 Risk + Handoff).
- User-research plan for fork §10.4(e) TWR/MWR (+1 Sprint-plan).

**Confidence the downstream agents have what they need**: High.
- **P-2** has: feature list with sprint targets, fork points, resource assumptions, velocity baseline, locked contracts.
- **P-3** has: 22 risks with owners + architect §11 cross-reference + compliance checklist as control-list.
- **I-1** has: TDD test-first module list, Feature Registry seed spec, compliance-infra precedence (Sprint 0 gating).
- **I-2 / I-3** has: 20 user-facing features with acceptance criteria, API contracts, data contracts, Gate wiring rules.
- **I-4** has: environment matrix, deployment checklist, launch go/no-go criteria.

Threshold ≥ 80 achieved; pACS 85/100.

---

*Planning synthesis produced by planning-lead sub-agent (second role) for workflow wf-portfolio-001, step P-1.*
*This document is the English primary version. Korean translation to be produced by @translator agent after P-1 completes.*
*Citations: architect doc (`output-arch-P-1-en.md`) §-references; R-1 §-references; R-2 §-references; R-3 §-references; R-3 verification report §-references.*
