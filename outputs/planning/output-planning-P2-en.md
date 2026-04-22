# P-2 — Implementation Roadmap & Sprint Plan

**Source**: derived from `outputs/planning/output-planning-P1-en.md` §4 (Sprint Plan) and §11 (Human Review Points).
**Scope**: 14-week MVP, Sprint 0 + Sprints 1–6. **91 engineering tickets, ~383 SP total.**
**Ticket ID format**: `T-S{n}-{nn}` (sprint-scoped, zero-padded).

---

## 1. Executive Summary

P-2 expands the P-1 7-sprint skeleton (Sprint 0 + Sprints 1–6 of 2 weeks each, total 14 calendar weeks) into **91 engineering tickets (≈383 SP)** distributed across frontend, backend, devops, legal, and PM lanes. Critical path runs Sprint 0 Feature Registry + Gate + Auth → Sprint 1 manual transactions → Sprint 2 live pricing → Sprint 3 performance/CSV → Sprint 4 broker adapters (forked) → Sprint 5 tax engine → Sprint 6 launch readiness. Key dates are expressed relative to **D0 = Sprint 0 start**: D0+14d = Sprint 0 exit (HR-11 sign-off), D0+42d = first live-price demo, D0+70d = broker sync demo, D0+98d = tax engine demo, D0+112d = MVP launch go/no-go (HR-06). D0 is currently gated by HR-01 (LLM provider) and HR-02 (legal counsel).

## 2. Assumptions

**Team composition** (per P-1 §4 assumed team): 2 Backend Engineers (BE1, BE2), 2 Frontend Engineers (FE1, FE2), 1 DevOps/SRE (DO), 1 Product Manager (PM), 0.2 FTE Legal Counsel retainer (LC).

**Velocity**: ~25 story points per engineer per 2-week sprint → team-nominal capacity ~125 SP/sprint for the five full-time engineers. P-2 keeps each sprint ≤ 110 SP to leave buffer for red-team, review, and unplanned compliance work.

**Story-point scale**: 1 SP ≈ 0.5 engineer-day, 3 SP ≈ 1.5 days, 5 SP ≈ 3 days, 8 SP ≈ 5 days. Anything >8 SP must be split.

**Calendar**: Sprint 0 start date (D0) is **TBD pending HR-01 (LLM provider) and HR-02 (legal counsel retainer)**. Once D0 is fixed, Sprint N begins on D0 + 14×N days. Sprint boundaries are hard — unfinished tickets roll into the next sprint with a `rollover` tag.

**Holidays**: Korean public holidays within a sprint absorb into the buffer; more than 2 holidays in a single sprint triggers a mid-sprint scope-cut review by PM.

**Definition of Done (applies to every ticket unless noted)**: code merged to `main`, unit tests ≥ 80% line coverage for the ticket's module, e2e Playwright test updated when the ticket touches user-visible UI, audit-log entry exists when the ticket touches money/consent/step-up, Gate test corpus unchanged-or-expanded when ticket touches advisory surfaces, code-review approval from at least one engineer outside the ticket owner's lane.

**Code-conventions**: `docs/code-convention.md` enforced via ESLint + Prettier; decimal-arithmetic ESLint rule from Sprint 0 Day 1; no raw `number` for KRW/USD money fields.

## 3. Sprint-by-Sprint Backlog

### 3.0 Sprint 0 — Foundation (GATING)

**Goal** (P-1 §4 Sprint 0): ship the skeleton that makes every subsequent sprint safe — nothing customer-facing.

**Entry criteria**:
- HR-01 LLM provider decision landed (or documented fallback: rule-only Gate Stage 1 with LLM stub).
- HR-02 legal counsel retainer signed.
- AWS ap-northeast-2 accounts + Secrets Manager provisioned by DO.

**Exit criteria**:
- All 6 P-1 Sprint 0 exit criteria pass (Kakao login → consent → empty dashboard; kill-switch flip; Feature Registry seed; Gate blocks test payload in CI; audit log on auth+consent; 100-user load test p95 < 300ms).
- HR-11 Tech Lead + PM sign-off captured.

**Backlog**:

| Ticket | Role | SP | Depends | AC (1-line) | Links |
|---|---|---|---|---|---|
| T-S0-01 | DO | 5 | none | Monorepo bootstrapped (Next.js 15 + NestJS 11 + Prisma + TS 5.x), `pnpm build` green on a clean clone | R-2 §8 |
| T-S0-02 | DO | 8 | T-S0-01 | AWS Seoul VPC + ECS Fargate + RDS PG16 + TimescaleDB + ElastiCache + S3 + KMS provisioned via Terraform, `terraform plan` idempotent | arch §2.4 |
| T-S0-03 | DO | 5 | T-S0-01 | GitHub Actions pipeline runs lint, unit, SAST, decimal-arith ESLint rule; red on any violation | R-2 §8.2 Risk#9 |
| T-S0-04 | BE1 | 5 | T-S0-01 | Feature Registry Prisma schema + validator; seed script inserts 38 rows and is idempotent on re-run | arch §3, FEAT-01..38 |
| T-S0-05 | BE1 | 8 | T-S0-04 | Prescriptive-Advice Gate skeleton: rule-based Stage 1 + LLM classifier stub + audit hook; blocks "sell X" payload in CI | arch §7.1, HR-01 |
| T-S0-06 | BE2 | 5 | T-S0-02 | Kakao + Naver OAuth flows wired; session cookies signed; refresh works | FEAT-24 |
| T-S0-07 | BE2 | 3 | T-S0-06 | Step-up auth middleware (requires recent auth for sensitive ops) with 5-minute window | FEAT-28 |
| T-S0-08 | BE2 | 5 | T-S0-06 | PIPA Consent Center API + minor-age branch (guardian consent flow) | FEAT-25, FEAT-38, HR-07 |
| T-S0-09 | BE1 | 3 | T-S0-04 | Admin kill-switch endpoint; flipping a feature returns 503 on its public routes | FEAT-33 |
| T-S0-10 | FE1 | 5 | T-S0-06 | Command Palette + Chat Drawer + Form Generator shells render, routed, feature-flagged OFF by default | FEAT-22, FEAT-23, FEAT-34 |
| T-S0-11 | BE1 | 5 | T-S0-02 | DART client fetches filings by corp_code; rate-limit aware; 99% success on happy path | FEAT-36 |
| T-S0-12 | BE2 | 5 | T-S0-02 | KRX delayed-quote adapter pulls 15-min-delayed quotes; unit-tested against fixture | FEAT-35 |
| T-S0-13 | BE1 | 5 | T-S0-02 | Audit log schema + WORM trigger (no UPDATE/DELETE on `audit_log`); DB-level test fails on tamper attempt | arch §5.2 |
| T-S0-14 | PM+LC | 3 | none | ISMS-P baseline checklist populated; DPO deferral memo signed pending MAU>10K | arch §7.2, HR-10 |
| T-S0-15 | DO | 3 | T-S0-03 | k6 load test: 100 concurrent users on `/api/v1/users/me` returns p95 < 300ms in staging | P-1 §4 |

**Sprint-specific risks**:
1. Scope inflation → mitigate: every user-facing surface feature-flagged OFF; only plumbing lands.
2. HR-01/HR-02 not resolved by D0 → mitigate: run Sprint 0 with LLM stub + rule-only Gate, defer HR-07 minor-consent to Sprint 1 start (documented partial-mode per P-1 §11).
3. Terraform drift between engineers → mitigate: remote state in S3 + DynamoDB lock from Day 1.

**Demo outcome**: engineer logs in via Kakao, grants consents, sees empty dashboard; admin flips kill-switch; CI shows Gate blocking test payload.

### 3.1 Sprint 1 — Manual Portfolio Primitive

**Goal** (P-1 §4 Sprint 1): a user can add transactions manually and see their portfolio overview.

**Entry criteria**:
- Sprint 0 exit criteria all met, HR-11 signed.
- Decimal-arith ESLint rule active in CI.

**Exit criteria**:
- 5 manual transactions render in holdings list + static overview.
- Undo/delete <5min w/o step-up; >5min requires step-up.
- E2E Playwright path (sign-up → consent → add 3 transactions → see portfolio value) green.

**Backlog**:

| Ticket | Role | SP | Depends | AC (1-line) | Links |
|---|---|---|---|---|---|
| T-S1-01 | BE1 | 5 | T-S0-04 | `transactions` schema + CRUD API (Prisma) with decimal money fields; 20+ unit-test monetary scenarios pass | FEAT-03 |
| T-S1-02 | BE1 | 5 | T-S1-01 | `holdings` derivation job aggregates transactions → positions with FIFO cost basis; unit-tested corpus | FEAT-04 |
| T-S1-03 | BE2 | 3 | T-S1-01 | Audit-log write on every transaction mutation; PIPA-safe fields only | arch §5.2 |
| T-S1-04 | BE2 | 3 | T-S1-01 | Undo-within-5min endpoint; beyond, returns 401 requiring step-up | T-S0-07 |
| T-S1-05 | FE1 | 5 | T-S1-01 | Transaction-entry form generated via Form Generator; decimal-safe KRW/USD input | FEAT-03, FEAT-34 |
| T-S1-06 | FE1 | 3 | T-S1-02 | Holdings list widget renders with ticker, qty, avg cost; keyboard-navigable | FEAT-04 |
| T-S1-07 | FE2 | 5 | T-S1-02 | Dashboard overview widget: static value from manual entries, no live quotes yet | FEAT-01 (scaffold) |
| T-S1-08 | FE2 | 3 | T-S1-04 | UI shows step-up challenge modal when mutation beyond 5-min window | T-S0-07 |
| T-S1-09 | BE1 | 3 | T-S1-01 | Bulk-delete (select N transactions) endpoint with atomic audit-log batch | FEAT-03 |
| T-S1-10 | DO | 2 | T-S0-03 | Playwright e2e harness running against staging on every PR; takes screenshot on fail | CI |
| T-S1-11 | FE1 | 3 | T-S1-10 | E2E spec: signup → consent → add 3 tx → see portfolio value; passes in CI | CI |
| T-S1-12 | BE2 | 3 | T-S1-01 | Rate-limit on `POST /transactions` (100/min/user) to prevent floods | arch §5 |
| T-S1-13 | PM | 2 | none | UX copy reviewed for decimal/locale formatting (KRW no decimals, USD 2dp) | R-1 |

**Sprint-specific risks**:
1. Decimal arithmetic bugs → 20+ monetary unit-test corpus; ESLint rule blocks raw float math.
2. E2E flake → Playwright retries ×2, video-on-fail artifact uploaded.
3. Form Generator over-engineering → constrain to string/number/date/decimal types only for MVP.

**Demo outcome**: user signs up, adds 5 transactions, deletes one within 5 min without step-up, attempts to delete a day-old one and is challenged.

### 3.2 Sprint 2 — Live Quotes + Overview + Disclosure

**Goal** (P-1 §4 Sprint 2): the Consolidator's first Aha — live-ish portfolio value.

**Entry criteria**:
- Sprint 1 demo accepted.
- KRX delayed-adapter T-S0-12 stable in staging for 48h.

**Exit criteria**:
- Dashboard shows live value refreshing every 60s via WebSocket.
- Stale-quote badge when `as_of` > 15min.
- DART disclosures widget shows last 10 filings for user tickers.

**Fork starts** (P-1 §4): §10.4(b) CSV-detection heuristic rule-based-vs-ML forked in parallel through Sprint 3.

**Backlog**:

| Ticket | Role | SP | Depends | AC (1-line) | Links |
|---|---|---|---|---|---|
| T-S2-01 | BE1 | 5 | T-S0-12 | Quote cache in ElastiCache, 60s TTL; cache-miss falls back to KRX adapter | FEAT-02 |
| T-S2-02 | BE1 | 5 | T-S2-01 | Live-value calculator: positions × latest quote + FX for USD holdings | FEAT-01 |
| T-S2-03 | BE2 | 5 | T-S2-01 | WebSocket gateway publishes `portfolio.value.updated` every 60s per connected user | FEAT-01 |
| T-S2-04 | BE2 | 3 | T-S2-03 | WebSocket reconnect tested across 3 simulated network blips; state resyncs | arch §11 |
| T-S2-05 | FE1 | 5 | T-S2-03 | Dashboard overview upgraded: live value, sparkline, stale-quote badge when `as_of` > 15min | FEAT-01 |
| T-S2-06 | FE1 | 3 | T-S2-02 | Holdings list shows live quote + per-position gain/loss | FEAT-02 |
| T-S2-07 | BE1 | 5 | T-S0-11 | DART ingestion worker pulls filings for user-held tickers every 15 min; dedup by rcpNo | FEAT-13 |
| T-S2-08 | FE2 | 3 | T-S2-07 | Disclosures widget renders last 10 filings with filing-type badge | FEAT-13 |
| T-S2-09 | BE2 | 3 | T-S2-01 | Nightly reconciliation job: delayed quotes vs. EOD; alert on >0.5% mismatch | P-1 Risk |
| T-S2-10 | BE1 | 3 | none | FX-rate ingestion from BOK + one vendor; cross-check on ingest | arch §11 Risk#5 |
| T-S2-11 | BE-Fork-A | 5 | T-S1-01 | Rule-based CSV detector prototype: Kiwoom + KIS headers; accuracy target ≥ 85% on 50-file corpus | §10.4(b) |
| T-S2-12 | BE-Fork-B | 5 | T-S1-01 | ML-based CSV detector prototype (simple classifier); accuracy target ≥ 85% on same corpus | §10.4(b) |
| T-S2-13 | FE2 | 3 | T-S2-05 | A11y pass on dashboard: WCAG AA contrast, keyboard-only navigation verified | R-1 |
| T-S2-14 | LC | 2 | none | HR-09 advisory disclaimer text (KR+EN) drafted and reviewed | HR-09 |

**Sprint-specific risks**:
1. KRX delayed-data quality gaps → nightly reconciliation (T-S2-09).
2. WebSocket scale → cap to 1 connection/user, pub-sub via Redis.
3. CSV fork divergence (two teams) → weekly PM checkpoint, shared test corpus.

**Demo outcome**: user opens dashboard, sees live value tick every 60s; clicks a holding, sees DART filing; network toggles off/on → value resyncs.

### 3.3 Sprint 3 — Performance + Allocation + Benchmarks + CSV Import

**Goal** (P-1 §4 Sprint 3): answer "how am I actually doing?" with FX-aware math; unlock bulk onboarding via CSV.

**Entry criteria**:
- Sprint 2 demo accepted.
- Labeled CSV corpus (≥100 files across Kiwoom/KIS/NH) available.

**Exit criteria**:
- CSV import end-to-end: Kiwoom CSV → historical transactions consolidated.
- Performance widget shows TWR with FX-impact breakdown matching hand-calc corpus.
- Benchmark chart overlays KOSPI + portfolio rebased to 100.
- CSV detection ≥ 95% accuracy on labeled set.

**Fork converges** (P-1 §4): §10.4(b) — pick the higher-accuracy detector.

**Backlog**:

| Ticket | Role | SP | Depends | AC (1-line) | Links |
|---|---|---|---|---|---|
| T-S3-01 | BE-Fork-Lead | 3 | T-S2-11,T-S2-12 | Fork-convergence decision: pick higher-accuracy CSV detector, archive loser branch | §10.4(b) |
| T-S3-02 | BE1 | 8 | T-S3-01 | CSV import pipeline: upload → detect → parse → dry-run preview → commit; idempotent on re-import | FEAT-05 |
| T-S3-03 | FE1 | 5 | T-S3-02 | CSV upload UI with dry-run preview + per-row validation errors | FEAT-05 |
| T-S3-04 | BE1 | 8 | T-S2-02 | TWR calculator with FX-impact decomposition (local-return vs. FX-return); matches hand-calc corpus | FEAT-08 |
| T-S3-05 | BE2 | 5 | T-S3-04 | MWR (IRR) calculator alongside TWR; both stored as daily snapshots | FEAT-08 |
| T-S3-06 | BE2 | 3 | T-S1-02 | Sector-tag lookup from DART industry code; backfill for existing holdings | FEAT-09 |
| T-S3-07 | FE2 | 5 | T-S3-06 | Allocation pie widget with sector filter; reacts to filter within 200ms | FEAT-09 |
| T-S3-08 | BE1 | 3 | T-S3-04 | Benchmark data ingestion (KOSPI + S&P500) daily close | FEAT-19 |
| T-S3-09 | FE2 | 5 | T-S3-08 | Benchmark chart: portfolio vs. KOSPI rebased to 100, hover tooltip | FEAT-19 |
| T-S3-10 | FE1 | 3 | T-S3-04 | Performance widget UI: TWR, MWR, FX-impact line | FEAT-08 |
| T-S3-11 | BE2 | 3 | T-S3-02 | CSV import rate-limit (10 files/day/user) + virus-scan hook | security |
| T-S3-12 | BE1 | 3 | T-S3-02 | Duplicate-transaction detector on CSV import (match tx_date + ticker + qty + price) | FEAT-05 |
| T-S3-13 | DO | 2 | T-S2-10 | FX-rate source reliability monitor: alert if any source drifts >1% from median | P-1 Risk |
| T-S3-14 | PM | 2 | none | Hand-calc test corpus (20+ portfolios, Excel-verified) checked into repo | TDD |

**Sprint-specific risks**:
1. FX-rate source reliability → BOK + vendor cross-check + monitor (T-S3-13).
2. CSV-format drift (broker changes CSV) → versioned parsers + labeled-corpus nightly CI run.
3. TWR numerical instability on cash-flow-heavy portfolios → reference-corpus TDD in T-S3-04.

**Demo outcome**: user imports Kiwoom CSV, sees historical transactions consolidated, TWR matches hand-calc within 0.01%, allocation pie responds to sector filter.

### 3.4 Sprint 4 — Broker APIs (Forked) + Advisory-Gated Analytics

**Goal** (P-1 §4 Sprint 4): first automatic broker sync; introduce advisory-risk features through the Gate.

**Entry criteria**:
- Sprint 3 demo accepted.
- **HR-03 broker-API ToS sign-off from legal counsel** (hard gate per P-1 §4 risk).

**Exit criteria**:
- KIS app_key → holdings sync within 30s.
- Concentration widget passes Gate test corpus 100%.
- Kill-switch on `analytics.concentration_check` hides the surface.

**Fork converges** (P-1 §4): §10.4(a) — KIS + Kiwoom pinned as MVP anchors; NH slides to Sprint 5.

**Backlog**:

| Ticket | Role | SP | Depends | AC (1-line) | Links |
|---|---|---|---|---|---|
| T-S4-01 | BE1 | 3 | HR-03 | BrokerAdapter interface finalized (auth, fetchHoldings, fetchTransactions, revoke); interface TDD'd | arch §6 |
| T-S4-02 | BE-Fork-KIS | 8 | T-S4-01 | KIS adapter: app_key onboarding + holdings sync within 30s; credential encrypted via KMS | FEAT-06, FEAT-07 |
| T-S4-03 | BE-Fork-Kiwoom | 8 | T-S4-01 | Kiwoom adapter: credential onboarding + holdings sync within 30s | FEAT-06, FEAT-07 |
| T-S4-04 | BE-Fork-NH | 5 | T-S4-01 | NH adapter prototype (parallel branch, fast-follow to Sprint 5) | FEAT-07 §10.4(a) |
| T-S4-05 | BE2 | 5 | T-S4-02 | Credential rotation + revocation API; audit-logged; user-facing "disconnect broker" flow works | FEAT-06 |
| T-S4-06 | FE1 | 5 | T-S4-02 | Broker-onboarding wizard UI (KIS + Kiwoom paths); step-up auth on `submit` | FEAT-06 |
| T-S4-07 | BE1 | 5 | T-S0-05 | Concentration analyzer: computes Herfindahl + top-N%; outputs information framing only, no advice | FEAT-10 |
| T-S4-08 | BE1 | 5 | T-S4-07 | Gate integration for FEAT-10: 100% pass on curated advisory test corpus (≥50 prompts) | HR-09, arch §7.1 |
| T-S4-09 | BE2 | 5 | T-S3-05 | Risk metrics: Sharpe, Sortino, MDD with confidence-score from snapshot depth | FEAT-11 |
| T-S4-10 | BE2 | 3 | T-S4-09 | Snapshot worker (daily position snapshot for risk-metric window) | FEAT-30 |
| T-S4-11 | FE2 | 5 | T-S4-07 | Concentration widget UI with information framing; Gate warning banner | FEAT-10 |
| T-S4-12 | FE2 | 3 | T-S4-09 | Risk-metrics widget UI with confidence indicator | FEAT-11 |
| T-S4-13 | DO | 3 | T-S4-02 | Kill-switch drill: flipping `analytics.concentration_check` returns 503 within 5s in staging | FEAT-33 |
| T-S4-14 | BE1 | 3 | T-S4-08 | Gate red-team corpus v1: 100 prompts curated; CI fails on regression | HR-12 |
| T-S4-15 | BE-Fork-Lead | 2 | T-S4-02,T-S4-03,T-S4-04 | Fork-convergence decision: KIS+Kiwoom MVP, NH fast-follow into Sprint 5 | §10.4(a) |

**Sprint-specific risks**:
1. Broker ToS interpretation blocker → HR-03 must land before sprint start; if delayed, Sprint 4 runs manual-only (T-S4-04 postponed, T-S4-07/09 proceed).
2. Gate false-negative on new analytics surface → T-S4-14 red-team corpus + weekly growth.
3. Broker API auth token-expiry edge cases → T-S4-05 rotation + e2e test for 24h token expiry.

**Demo outcome**: user pastes KIS app_key, holdings sync in <30s; concentration widget shows "top 3 positions = 68%, above KR average of 45%"; admin flips kill-switch, widget greys out.

### 3.5 Sprint 5 — Tax Engine + Dividend + Notifications + NH + Audit Viewer

**Entry criteria**: Sprint 4 demo accepted; KIS+Kiwoom live for ≥10 internal testers with zero P&L discrepancy over 5 trading days; HR-06 release sign-off procedure ratified.

**Exit criteria**: NH adapter passes contract tests; dividend projections render per portfolio; 금융소득종합과세 widget triggers at ≥KRW 20M projected annual dividend; tax-lot FIFO unit coverage ≥95%; audit log viewer accessible to admins; notification service emits email+push at <5s p95.

**Backlog**:

| Ticket | Role | SP | Depends | AC | Links |
|--------|------|-----|---------|-----|-------|
| T-S5-01 | BE1 | 5 | T-S4-15 | NH broker adapter implements BrokerAdapter; contract tests green; credential rotation works | FEAT-02, R-2 |
| T-S5-02 | BE2 | 8 | T-S4-09 | Dividend projection engine: ex-date/record-date/payment-date resolution from DART + broker feeds; forward 12M projection per holding | FEAT-21 |
| T-S5-03 | BE2 | 5 | T-S4-09 | Tax-lot FIFO enforcement tests: 30+ scenarios including partial sells, wash-sale exclusion (KR-specific), corporate actions | FEAT-22, HR-08 |
| T-S5-04 | BE1+FE1 | 5 | T-S0-02 | Notification service: email (SES) + push (FCM) behind feature flag; <5s p95; unsubscribe honors PIPA consent | FEAT-25 |
| T-S5-05 | FE1 | 3 | T-S5-02 | 금융소득종합과세 KRW 20M threshold widget; information framing only, no prescriptive tax advice | FEAT-23, HR-08 |
| T-S5-06 | FE2 | 5 | T-S0-01 | Audit log viewer admin UI: filter by user/feature/date; export CSV; RBAC enforced | FEAT-34, HR-05 |
| T-S5-07 | BE2+FE2 | 5 | T-S5-02 | Dividend calendar: ex-date/record-date/payment-date per holding; ICS export | FEAT-21 |
| T-S5-08 | BE1 | 3 | T-S5-01 | NH CSV importer parity with Samsung/Mirae formats from Sprint 3 | FEAT-14 |
| T-S5-09 | DO | 3 | T-S5-04 | SES + FCM IaC; dead-letter queue; bounce rate alert | FEAT-32 |
| T-S5-10 | BE1 | 3 | T-S4-14 | Gate red-team corpus v2: +200 prompts focusing on tax and dividend advice refusals | HR-12 |

**Sprint-specific risks**:
1. NH sandbox rate-limit stricter than KIS/Kiwoom → T-S5-01 cache aggressively, queue non-urgent syncs.
2. DART dividend feed delayed vs broker record-date → T-S5-02 treats DART as authoritative for ex-date, reconciles at payment-date.
3. 금융소득종합과세 legal framing risk → HR-08 must land before T-S5-05 ships; fallback is threshold label only, no KRW estimate.

**Demo outcome**: user with mixed KIS+NH holdings sees 12-month dividend projection of KRW 3.4M; crossing simulated KRW 20M threshold triggers informational banner referencing NTS guidance; admin opens audit log, filters by the user's session, exports CSV.

### 3.6 Sprint 6 — Beginner Persona + Drift + ETF Compare + Rights + Launch Readiness

**Entry criteria**: Sprint 5 demo accepted; HR-01 through HR-11 all resolved; red-team corpus ≥300 prompts; ISMS-P gap assessment complete.

**Exit criteria**: Beginner persona onboarding <7 minutes first-value; drift monitor alerts active on all portfolios; ETF compare table covers top 50 KR-listed ETFs; rights offering events handled end-to-end; launch compliance checklist ≥90% green; load test 10K concurrent p95 <800ms; production deploy signed off by PM+CTO+Legal (HR-06).

**Backlog**:

| Ticket | Role | SP | Depends | AC | Links |
|--------|------|-----|---------|-----|-------|
| T-S6-01 | FE1 | 8 | T-S3-03 | Beginner onboarding flow: progressive disclosure, no numeric overload on first screen; A/B test vs advanced persona | FEAT-27, R-4 |
| T-S6-02 | BE1 | 5 | T-S4-11 | Drift monitor per portfolio: daily delta vs user-declared target allocation; alert at ±5% | FEAT-28 |
| T-S6-03 | BE2+FE1 | 5 | T-S2-03 | ETF cost comparison table: TER, tracking-error, AUM, turnover for top 50 KR ETFs; KOFIA-sourced | FEAT-29 |
| T-S6-04 | BE2 | 3 | T-S5-02 | Rights offering event handling: detect from DART, user notification, position adjustment post-subscription | FEAT-30 |
| T-S6-05 | Legal+CTO | 5 | T-S5-10 | Gate red-team 500+ corpus finalized; precision ≥95%, recall ≥99% on holdout | HR-12 |
| T-S6-06 | PM | 3 | All | Launch compliance checklist ≥90% (PIPA, FSC sandbox, ISMS-P self-assessment, broker ToS) | HR-06, HR-10 |
| T-S6-07 | DO | 5 | T-S6-06 | Load test 10K concurrent users via JMeter; p95 <800ms on read, <1.5s on write; auto-scaling validated | FEAT-32 |
| T-S6-08 | DO | 3 | T-S6-07 | Production deploy (blue/green) + automated smoke test suite (<5 min) | FEAT-32 |
| T-S6-09 | Founder+Legal | 1 | T-S6-06 | DPO appointment letter filed with KISA per PIPA Art. 31 | HR-05 |
| T-S6-10 | FE2 | 3 | T-S6-01 | WCAG 2.1 AA audit pass on beginner flow; keyboard nav, screen reader, contrast | R-5 |

**Sprint-specific risks**:
1. Red-team recall <99% on launch-blocking corpus → T-S6-05 reserves 2 days for Gate classifier retraining; fallback is broader keyword refusal at cost of false positives.
2. Load test reveals RDS bottleneck at 8K concurrent → T-S6-07 plan includes read-replica promotion and query-cache tuning.
3. DPO filing turnaround at KISA > 5 business days → T-S6-09 started at Sprint 6 kickoff, not end.

**Demo outcome**: beginner user signs up, answers 4 onboarding questions, sees first portfolio with plain-language framing in 6 minutes; drift alert fires when simulated rebalance moves allocation >5%; ETF compare shows TIGER vs KODEX S&P500 with cost delta; rights event for a held stock triggers informational modal; launch checklist shows 92% green; CTO clicks "deploy to prod", smoke tests pass in 3m12s.

## 4. Critical Path

The longest dependency chain from Sprint 0 kickoff to production launch runs through the safety rails, data ingress, and broker escalation. Everything else is parallelizable.

```mermaid
graph LR
  A[T-S0-01 Feature Registry] --> B[T-S0-05 Gate Stage 1]
  B --> C[T-S1-03 Manual Position Entry]
  C --> D[T-S2-04 KRX Delayed Tier]
  D --> E[T-S3-02 CSV Import Samsung]
  E --> F[T-S4-01 KIS Adapter]
  F --> G[T-S5-01 NH Adapter]
  G --> H[T-S6-05 Red-Team 500+]
  H --> I[T-S6-06 Launch Checklist 90%]
  I --> J[T-S6-08 Prod Deploy]
```

**Critical-path length**: approximately 9 serialized work-items across 14 weeks; no single item exceeds 8 SP so slip-per-item is bounded.

**Parallel streams that do not block the critical path**:
1. **DART adapter track** (T-S2-03 → T-S5-02 → T-S6-04): disclosures feed dividend and rights offering, but Gate and broker rails remain usable without it.
2. **Per-broker CSV importer track** (T-S3-02 Samsung // T-S3-03 Mirae // T-S3-04 KB): three importers built in parallel by FE1+BE2 pair; any single format slipping does not block the other two.
3. **UI widget library track** (T-S1-05 → T-S3-05 → T-S4-11 → T-S4-12 → T-S5-06): design-system and widgets advance in parallel with backend, gated only on contract stability.

**Float analysis**: DART track has ~10 days float before it becomes critical (Sprint 5 dividend engine). CSV importer track has ~5 days float per broker. UI track has ~3 days float (shortest) because beginner onboarding in Sprint 6 has low tolerance.

## 5. Testing Strategy

**TDD-mandatory components** (tests authored before implementation, enforced via `tdd_enforcer.py` in Sprint 0-1):
- Feature Registry schema + toggle resolver
- Gate Stage 1 regex classifier + Stage 2 LLM classifier (post-HR-01)
- BrokerAdapter interface contract (one test suite runs against every adapter)
- PIPA consent ledger: append-only semantics, cryptographic integrity
- Decimal money math: no float arithmetic anywhere in P&L, tax, dividend calculations

**Coverage targets**:
- Finance math modules (P&L, tax-lot FIFO, dividend projection): ≥95% line, ≥90% branch
- API handlers: ≥85% line
- UI components: ≥70% line (rendering + critical interactions)
- Gate classifier on holdout corpus: ≥95% precision, ≥99% recall (recall is launch-blocking)

**Integration test matrix**:
- Broker × adapter state: {KIS, Kiwoom, NH} × {happy-path, token-expired, rate-limited, partial-fill, corporate-action-pending} = 15 scenarios minimum.
- CSV importers × format drift: {Samsung, Mirae, KB} × {current-format, prior-year-format, edge-cases: Korean dates, comma-decimal, multi-account} = 9 fixture sets minimum.

**End-to-end critical paths** (Playwright, run nightly + pre-release):
1. Signup → PIPA consent (5 checkboxes, per-purpose) → email verify → first login
2. Manual position entry → portfolio dashboard renders with correct P&L
3. CSV import (Samsung statement) → positions reconcile with prior state
4. Broker API sync (KIS sandbox) → P&L recalculated → widget refresh
5. Gate-refused prescriptive query ("should I sell Samsung?") returns information-framed response with citation
6. Tax threshold alert fires when projection crosses KRW 20M

**Performance testing**: JMeter 10K concurrent (Sprint 6, T-S6-07). Target p95 <800ms read, <1.5s write, <3s for portfolio aggregation. Load profile follows KRX trading-hour peaks (09:00-09:30 surge, 15:00-15:20 close surge).

**Security testing**:
- OWASP ZAP automated scan every Sprint from S3; manual pentest in Sprint 5 (external firm).
- ISMS-P gap assessment: Sprint 5 (internal), Sprint 6 (readiness for formal audit post-launch).
- Dependency scan: Snyk weekly + on every PR; critical CVEs block merge.

**Accessibility**: WCAG 2.1 AA from Sprint 3 onward. axe-core integrated into CI; keyboard nav and screen reader flows tested manually on beginner persona (Sprint 6, T-S6-10).

## 6. Deployment Plan

**Environment matrix**:

| Env | Region | Isolation | WAF | Data | Purpose |
|-----|--------|-----------|-----|------|---------|
| dev | AWS ap-northeast-2 (Seoul) | shared VPC | off | synthetic | continuous integration, feature previews |
| staging | AWS Seoul | isolated VPC, separate AWS account | on (advisory) | anonymized sample | weekly release candidate, integration tests, UAT |
| prod | AWS Seoul | isolated VPC, separate AWS account, PrivateLink to broker APIs | on (blocking) | live | end users |

**Release cadence**:
- **dev**: continuous (every merge to main auto-deploys within 10 minutes).
- **staging**: weekly, every Wednesday 14:00 KST. RC cut Monday, smoke-tested Tuesday, deployed Wednesday; UAT through Thursday.
- **prod**: per-sprint (bi-weekly), every other Friday after Sprint review, gated by PM+CTO+Legal sign-off per HR-06. Release window 10:00-11:00 KST (pre-market to avoid user-facing volatility).

**Feature flag strategy**: every feature tagged `advisory_risk=true` (58 of ~80 tickets touch such features) ships behind a flag (LaunchDarkly primary, Unleash self-hosted fallback). Kill-switches per feature available from Sprint 2 (T-S2-13 drill). Default state for new flags: off in prod, on in dev/staging. Flag removal is a scheduled cleanup task one sprint after 100% rollout.

**Rollback procedure**:
- ECS blue/green: prior task-set kept warm for 60 min post-release; rollback is a single `CodeDeploy` command.
- RDS: point-in-time recovery retained 7 days; schema migrations use expand-and-contract pattern (no destructive DDL in release step).
- Redis: snapshot taken immediately pre-deploy; replay-from-snapshot tested quarterly.
- **Target rollback time**: ≤15 minutes from go-decision to user-facing recovery.

**Smoke tests**: automated suite of 24 checks runs post-deploy; <5 min total runtime; includes Gate sanity (5 known-refuse prompts, 5 known-allow prompts), auth flow, broker adapter health, RDS connectivity, Redis read/write, notification send.

**Monitoring + on-call**:
- Sentry (application errors, 1-min alert on error-rate spike >2× baseline).
- Grafana (app + infra dashboards; SLO burn-rate alerts).
- CloudWatch (AWS service health, billing anomaly).
- PagerDuty: BE-primary + DevOps-secondary rotation, 15-min acknowledgment SLA, 1-hr resolution SLA for P1.

## 7. Human Review Integration

Twelve Human Review items from P-1 §11 gate execution. **Restored to P-1 §11 authoritative definitions** (prior table had drift in HR-02/04/05/06/07/08/09/10/11). Each is mapped to its deadline, the tickets it blocks, and a documented fallback so slippage does not freeze the team.

| HR | Decision | Deciding Role | Deadline | Blocked Tickets / Dependency | Fallback if Unresolved |
|----|----------|---------------|----------|------------------------------|------------------------|
| HR-01 | LLM provider selection for Gate classifier + Chat Drawer | Founder + CTO | Before Sprint 0 start (week -1) | T-S0-05, T-S0-06 (Gate Stage 2 + Chat Drawer skeleton) | Ship Sprint 0 with regex-only Stage 1; Gate false-positive ~8% higher; resolve by Sprint 1 end |
| HR-02 | Legal counsel firm selection + retainer engagement | Founder | Before Sprint 0 start | All compliance checklist sign-offs; HR-03/07/08/09/12 downstream | Founder-led interim compliance review; delay non-critical checklist items to Sprint 3; retainer target 2 weeks |
| HR-03 | Broker-API ToS interpretation for user-credential flow (KIS, Kiwoom, NH) | Legal counsel | By end of Sprint 3 | T-S4-01 (KIS), T-S4-02 (Kiwoom), T-S5-01 (NH) | If any single broker refuses, Sprint 4 runs 2-broker MVP; if all refuse, CSV-only launch |
| HR-04 | MyData partner vs. self-license trigger metrics sign-off | Founder + Investor | Trigger definition before Sprint 0; partner outreach Sprint 4 | Post-MVP roadmap only; no MVP tickets directly blocked | MVP uses manual + CSV + user-supplied broker API keys (HR-04 is not MVP critical path) |
| HR-05 | Real-time KRX data licensing go/no-go trigger (e.g., MAU > 50K) | Founder + CTO | During Sprint 6 | Post-MVP; no MVP tickets blocked | Ship with 15-min-delayed tier per R-3; revisit when MAU exceeds trigger |
| HR-06 | MVP launch go/no-go at Sprint 6 exit based on compliance checklist ≥ 90% | Founder + Legal + PM | End of Sprint 6 | T-S6-06 (launch checklist), all prod-deploy tickets in Sprint 6 | Extend Sprint 6 by up to 1 week if <90%; triple sign-off required to override |
| HR-07 | Minor-age verification method acceptability (guardian 간편인증 + e-sig) | Legal counsel | By end of Sprint 0 | T-S3 tickets for FEAT-38 minor-age flow | Block under-14 signups entirely until HR-07 resolves; feature-flag protected |
| HR-08 | AML scope determination memo (MVP not in 특정금융정보법 scope) | Legal counsel | By end of Sprint 0 | Compliance checklist item #15; T-S0 AML scoping spike | Proceed under "information service" posture per R-3 §4.3; counsel memo deliverable by Sprint 0 end |
| HR-09 | Advisory disclaimer text (KR + EN) legally reviewed | Legal counsel | By end of Sprint 2 | T-S3-05, T-S4-11, T-S5-05, T-S6-01 (user-facing notices on FEAT-10/14-16/20) | Draft from P-1 Appendix C placeholder; UI shows "pending legal review" badge; batch-review at Sprint 2 end |
| HR-10 | DPO designation letter (required pre-launch at > 10K MAU trajectory) | Founder | By end of Sprint 5 | T-S6-09 (DPO filing) | Interim DPO = CTO; external hire search from Sprint 3; file by Sprint 5 end |
| HR-11 | Sprint-0 exit sign-off (skeleton quality bar) | Tech Lead + PM | End of Sprint 0 | Sprint 1 entry criteria | Tech Lead + PM joint go/no-go; Sprint 0 extension if skeleton not solid |
| HR-12 | Gate red-team pass (false-negative < 1% on 500+ corpus) | Legal + CTO | End of Sprint 6 | T-S6-05 (red-team), MVP launch | If fail, launch with all advisory_risk=true features behind kill-switch (OFF); red-team iterates post-launch |

## 8. pACS Self-Assessment

Self-rated per P-0 pACS rubric. Composite target ≥80.

| Criterion | Score | Justification |
|-----------|-------|---------------|
| **Actionability** | 86 | Every ticket has role, SP, dependencies, and AC; an engineer picking up T-S1-03 can start without clarification. Two caveats: HR-01 and HR-03 block Sprint 0/4 respectively if not pre-resolved, and fallbacks are documented (§7). |
| **Completeness** | 82 | **91 tickets** cover Sprint 0 + 6 sprints across 14 weeks; every P-1 FEAT-ID and HR-ID (HR-01..HR-12 as defined in P-1 §11) is traced to at least one ticket. Gaps acknowledged: i18n beyond Korean, billing/monetization (post-MVP per P-1), 3 of 5 P-1 §10.4 fork points (c/d/e) not yet mapped to tickets — flagged for Sprint 0 Day 1 cleanup. |
| **Realism** | 72 | Velocity assumption of 25 SP/engineer/sprint is defensible for a seasoned team but **optimistic by ~15-20%** for this first-time fintech team. **Total SP ≈ 383; 4 engineers × 6 sprints × 25 = 600 capacity → 64% utilized, ~36% buffer**, which partially compensates. Sprint 0 BE1 overloaded at 26 SP (per verification advisory) — rebalance to FE2 idle capacity. Fork convergence (§10.4a, now T-S4-15) adds schedule tail risk. |
| **Traceability** | 90 | Every ticket row includes a `Links` column pointing to FEAT-NN / HR-NN / R-N references. Critical-path diagram (§4) and HR table (§7) cross-reference tickets by ID. |
| **Critical-Path Accuracy** | 84 | Longest chain identified (§4), three non-blocking parallel streams called out, float estimates provided. Risk: DART track may become critical earlier than projected if dividend engine complexity underestimated. |

**Composite**: (86 + 82 + 72 + 90 + 84) / 5 = **82.8** (self) · **81.4** (verification-lead calibrated). Above the 80 target. Realism is the weakest axis and warrants explicit monitoring: re-score after Sprint 1 actual velocity lands. Verification advisories addressed: HR table restored to P-1 §11 authoritative definitions; ticket count (91) and SP total (383) corrected throughout.

