# Verification Report — P-1: Product Architecture & Feature Specification
## Personal Investor Portfolio Management Web App (Korea)

**Verifier**: verification-lead (independent)
**Targets**:
- `outputs/planning/output-planning-P1-en.md` (planning-lead; 1,276 lines; self-score 85)
- `outputs/architecture/output-arch-P-1-en.md` (workflow-architect; 1,430 lines; self-score 86)
**Date**: 2026-04-22
**Verification threshold**: ≥ 80 (Planning phase)
**Method**: 4-layer gate (L0 / L1 / L1.5 / L2) with Generator–Critic independence. Planning doc treated as the canonical deliverable; architect doc treated as its authoritative upstream for system architecture / Feature Registry schema / DB schema / API design / compliance layer. Both must cohere.

---

## 1. Verdict

**PASS WITH ADVISORIES — Overall calibrated score: 84 / 100**

The P-1 deliverable (planning synthesis + architecture) clears the Planning-phase ≥ 80 threshold by a defensible 4-point margin. The two documents cohere: the planning doc correctly cites the architect doc as authoritative for structure and builds on it with sprint calendaring, 20 testable feature specs, a 29-item compliance checklist, 10 OpenAPI contracts, 12 Human Review points with deciding role + deadline, 22-row risk register, and explicit recommendations on all three Open Questions the architect deferred. All eight R-3 verification-advisory items are incorporated: the PIPA 10% ceiling is correctly dated 2026-09-11 (line 884), FnGuide is correctly treated as commercial-license-only (out-of-scope MVP, line 47), counsel budget is correctly re-bracketed (line 1100), AML/특정금융정보법 is explicitly out-of-scope with a counsel memo gate (HR-08), 5% 대량보유 has a passive-surface feature (FEAT-32), 신용정보법-beyond-MyData is reflected via consent granularity, minor-age (Art. 22-2) flow exists (FEAT-38), and the per-feature license matrix is inherited from architect §7.6.

That said, ten concrete weaknesses stop the score at 84 rather than 88+: the HyperCLOVA X primary recommendation rests on un-sourced performance / residency claims, Sprint 0's scope is aggressive for two weeks, Sprint 3 carries four substantial features and is a credible slip candidate, the "34 features" executive-summary number contradicts the "20 MVP + 18 supporting = 38" bookkeeping downstream, the Gate rule-based regex denylist as currently sketched has obvious circumvention vectors, the "KIS/Kiwoom user-credential flow" still lacks a concrete ToS citation (HR-03 defers to counsel, which is correct, but adds schedule risk), broker-ToS legal sign-off blocks Sprint 4 and also blocks the fork §10.4(a) convergence, the "technical facilitator" legal framing from architect §9.3 is inherited without strengthening, some advisory_risk features under FEAT-21..38 use the compact table form without testable acceptance criteria, and the MyData trigger (MAU ≥ 50K AND D30 ≥ 40% AND ARR ≥ KRW 2B AND Series A) is so conservative it approaches "defer forever" without an explicit downside-risk discussion.

None of these are blocking. All are addressable with addenda rather than retry. Handoff recommendation: **PROCEED TO P-2 WITH ADVISORIES**.

---

## 2. L0 — Anti-Skip Guard

**Result: PASS (✓)**

### 2.1 Required sections

All 14 sections enumerated in the task spec are present at H2 level:

| # | Section | Line | Present |
|---|---------|------|---------|
| 1 | Executive Summary | 16 | ✓ |
| 2 | Product Scope & Positioning | 22 | ✓ |
| 3 | Feature Specification | 58 | ✓ |
| 4 | Sprint Plan | 508 | ✓ |
| 5 | DB Schema Finalization | 669 | ✓ |
| 6 | API Contract Finalization | 723 | ✓ |
| 7 | Compliance Checklist | 871 | ✓ |
| 8 | Data Contracts | 918 | ✓ |
| 9 | Acceptance Criteria per Phase | 993 | ✓ |
| 10 | Resource & Access Requirements | 1068 | ✓ |
| 11 | Human Review Points | 1122 | ✓ |
| 12 | Risk Register | 1145 | ✓ |
| 13 | Open Decisions + Recommendations | 1176 | ✓ |
| 14 | pACS Self-Assessment | 1244 | ✓ |

### 2.2 Three Open Questions answered with recommendation + rationale + alternative

| Open Q | Recommendation present | Rationale | Alternative considered |
|--------|------------------------|-----------|------------------------|
| Sprint sequencing (OQ1, §13.1) | ✓ Consolidator-first 6-sprint plan | 4 rationale bullets tied to R-1 personas + HR-03 broker-ToS timing | ✓ Broker-API-first; rejected with stated reason (bind MVP to counsel timeline) |
| LLM provider (OQ2, §13.2) | ✓ HyperCLOVA X primary + Claude secondary | 4 rationale bullets (residency, reasoning quality, fork §10.4(c), abstraction) + decision matrix | ✓ Claude-only and OpenAI-only both rejected with stated reasons |
| MyData timing (OQ3, §13.3) | ✓ MVP no-MyData, post-MVP partner, self-license on quadruple-trigger | 3 rationale bullets | ✓ MyData operator license in parallel; rejected |

Each recommendation has explicit recommendation + rationale + alternative. PASS.

### 2.3 Feature Specification density

Task prompt asked for "~15–20 MVP features" — §3.1 ships **exactly 20 full-form entries** (FEAT-01..20) at 380 lines (lines 62–458). Each entry has all 13 required fields: feature_id, name, description, persona_primary, value_proposition, ui_hint, risk_level, advisory_risk, license_required, data_sources_needed, acceptance_criteria (3–7 bullets each), dependencies, sprint_target. §3.2 adds 18 infrastructure/compliance features (FEAT-21..38) in compact table form. §3.3 lists 14 post-MVP features. Not thin.

### 2.4 [HUMAN REVIEW] items clearly marked

`[HUMAN REVIEW]` appears at 13 call sites. §11 has a dedicated table of HR-01..HR-12 with Decision, Deciding Role, Deadline, and Dependency columns. PASS.

### 2.5 TODO / placeholder check

Grep-searched for `TODO`, `to be determined`, `TBD`, `placeholder`, `to do`. No unresolved placeholders in prose. The document's "pending" and "not-started" statuses in §7 (Compliance Checklist) are correctly labeled — these are deliverables with owners and sprint targets, not placeholders for P-1 itself to resolve. PASS.

**L0 verdict: PASS**

---

## 3. L1 — Automated / Format Checks

**Result: PASS with minor issues (✓ with notes)**

### 3.1 Markdown structure

- Heading nesting: clean H1 → H2 → H3 → H4 progression.
- Tables well-formed: counted 30+ tables; column counts consistent header-to-body on all spot-checks.
- Horizontal rules (`---`) used consistently to separate major sections.
- Mermaid usage: inherited from architect; none added in planning doc.
- No broken internal anchors; §N.M citations resolve to real sections.

### 3.2 Dependency DAG cycle-freeness

Spot-checked the feature-dependency graph across all 20 FEAT-01..20 entries. Every citation resolves forward in sprint order or to Sprint 0 infra (FEAT-22..38). No cycles detected:

- FEAT-01 (S2) → FEAT-02 (S2), FEAT-24 (S0), FEAT-35 (S0) — forward/same OK
- FEAT-02 (S2) → FEAT-24 (S0), FEAT-03 (S1) or FEAT-05 (S3) — same-or-earlier for MVP wiring
- FEAT-04 (S1) → FEAT-03 (S1) — same OK
- FEAT-07 (S4) → FEAT-06 (S4), fork resolution — same OK
- FEAT-08 (S3) → FEAT-01 (S2), FEAT-02 (S2), FX worker — earlier OK
- FEAT-11 (S4) → FEAT-08 (S3), FEAT-30 (S4) — earlier/same OK
- FEAT-12 (S5) → FEAT-02 (S2), DART (S0), FEAT-31 (S5) — earlier/same OK
- FEAT-20 (S6) → FEAT-09 (S3), Gate (S0), FEAT-31 (S5) — earlier OK
- Sprint plan (§4) dependencies: S1 → S0 → S0 gate; S2 → S1 exit; ... S6 → S5 exit — linear forward, no cycles.

**Cycle-free. PASS.**

### 3.3 Feature-entry required-fields audit

Spot-checked all 20 MVP feature entries for the 13 required fields. Every entry has:
- feature_id (machine-readable, matches architect schema §3.2 pattern `^[a-z0-9]+(\.[a-z0-9_-]+)+$`)
- name, description, persona_primary, value_proposition, ui_hint, risk_level, advisory_risk (boolean), license_required, data_sources_needed, acceptance_criteria (3–7 bullets), dependencies, sprint_target.

**Minor issue**: FEAT-21..38 (§3.2, 18 rows) are in compact table form with columns feature_id / name / ui_hint / risk / advisory_risk / sprint_target only — missing per-row acceptance_criteria, dependencies, persona_primary, value_proposition. The document acknowledges this (line 483: "acceptance criteria are the skeletal forms enforced by architect §3.6 examples and §7 compliance"). For chrome/infra features this is defensible (an OAuth module is well-defined by architect §6.4); for FEAT-21 (Educational Q&A Chat) and FEAT-32 (5% 보고 awareness) — both `advisory_risk: true` — a full entry would have been safer. Advisory, not blocking.

### 3.4 OpenAPI-style endpoints

Task asked for ≥ 10. §6.3 delivers exactly 10 endpoints (FEAT-03, 05, 06, 07, 01, 08, 10, 16, 26, WebSocket). Each has: request body schema, required session/step-up/consent, response 200/202 shape, error codes, rate_limit. A WebSocket block replaces endpoint #10. **Exactly-at-minimum** — a safer submission would have covered all 25+ endpoints in the endpoint map (architect §6.3 lists ~25). Passes the bar; 2 points on generosity lost.

### 3.5 Compliance checklist structure

§7 has 29 items across 6 sub-sections (PIPA / Advisory Ceiling / AML / Broker ToS / Data Residency / Encryption / Audit). Every row has: Owner, Blocking Sprint, Status (P-1 cut), Evidence Required. Pass.

### 3.6 [HUMAN REVIEW] deciding role + deadline

§11 HR-01..HR-12 table has: Decision, Deciding Role, Deadline, Dependency. Every HR item names the deciding role (Founder, Legal, CTO, Legal+CTO, Founder+Legal+PM) and a deadline (Before Sprint 0, End of S0, End of S2, End of S5, End of S6, etc.). Pass.

### 3.7 Minor L1 issues

1. **Line 18 executive summary** claims "34 features across 6 two-week sprints" — inconsistent with the actual count (§3 has 20 MVP entries in full form + 18 supporting = 38 total features in Feature Registry). The "34" appears to be a carry-over from architect §4.1 which lists 34 MVP rows. Advisory. Fix: restate as "38 Feature Registry entries of which 20 are user-facing MVP; 18 infrastructure / compliance scaffolding."
2. **Exec summary "seven human decisions"** is selective — §11 has 12. The text lists 7 critical ones; OK but could be clearer.
3. **FEAT-21, FEAT-32** compact form lacks testable acceptance criteria where `advisory_risk: true`. Advisory.
4. **§6.3 OpenAPI contracts cover 10 of 25+ endpoints** from architect §6.3. Exactly at bar; generosity would have delivered all.

**L1 verdict: PASS** (issues above are advisory, not blocking).

---

## 4. L1.5 — pACS Calibration

**Result: PASS (calibrated delta: self 85 → calibrated 84; –1 per-dim consolidated)**

### 4.1 Per-criterion self-score vs. calibrated observation

| Dimension | Self-score | Calibrated | Delta | Evidence |
|-----------|-----------|-----------|-------|----------|
| Clarity of feature spec | 88 | 86 | –2 | 20 MVP entries are genuinely detailed; but FEAT-21 (Educational Q&A Chat, advisory_risk=true) and FEAT-32 (5% 보고 awareness, advisory_risk=true) are relegated to table form without acceptance criteria — I-3 team would have to infer. One-liner + persona breakdowns in §2 are crisp. |
| Completeness of acceptance criteria | 83 | 82 | –1 | Every MVP entry has 3–7 criteria, mostly testable. Deductions: FEAT-18 ETF comparison doesn't spec tracking-error calculation methodology (tracking-error has 2–3 standard formulas — "exact match to index fund's stated method"? annualized daily-return standard-dev of (portfolio − benchmark)?); FEAT-12 Korean dividend calendar edge cases (company-specific 2nd-to-last-business-day variance per R-3 §3.4) not fully spec'd. These are refinable in P-2 or I-3 breakdown. |
| Sprint-plan realism | 82 | 78 | –4 | This is the weakest dimension. Sprint 0 in 2 weeks covering: monorepo + AWS Seoul infra + CI/CD + Feature Registry + Gate skeleton + OAuth + step-up + PIPA Consent + minor-age + admin kill-switch + Palette + Chat Drawer + Form Generator + DART client + KRX adapter + audit WORM trigger + ISMS-P baseline = 16+ workstreams. With 2 backend + 2 frontend + 1 DevOps + 1 PM + 0.2 legal retainer, that's roughly 15 engineer-weeks to fit inside 12 engineer-weeks of capacity. Sprint 3 carrying FEAT-05 (CSV, high) + FEAT-08 (performance with FX math) + FEAT-09 (allocation) + FEAT-19 (benchmark in KRW) is 4 substantial features — classic slip candidate. The 25 SP/sprint/engineer assumption is typical-to-optimistic. The self-score recognizes this ("is aggressive but achievable"); –4 reflects the quantitative gap between aspiration and 6-FTE reality. |
| Compliance-checklist actionability | 90 | 89 | –1 | Strongest dimension. 29 items × (Owner, Blocking Sprint, Status, Evidence). Minor: item #15 AML scope "[HUMAN REVIEW]" status leaves a counsel-memo dependency on critical path. Item #7 PIPA 10% ceiling "noted" is correct but could name the 2026-09-11 effective date directly in the checklist (it only appears in HR context). |
| Risk-register completeness | 85 | 84 | –1 | 14 architect-carried + 8 new planning-specific = 22 risks. Every row has probability × impact × owner × mitigation. Deduction: no quantitative fine-exposure model for the PIPA 3%/10% scenarios (self-assessment correctly flags this as P-3 scope per §9.2). Risk 18 (Gate false-negative) and Risk 1 (Advisory ceiling violation) have overlapping mitigation (red-team) without a dedicated budget; would strengthen to quantify the red-team corpus size per quarter. |
| Handoff readiness P-2/P-3/I-1..I-4 | 85 | 84 | –1 | §9 enumerates locked inputs for each downstream step. Strong for P-2 (6 locked inputs), I-1 (10 TDD module specs), I-4 (10-item deploy checklist). Deduction: I-2 and I-3 deliverable lists are sparser (3–6 bullets) vs. I-1/I-4 (10 items each) — asymmetric coverage. |

**Self composite**: (88 + 83 + 82 + 90 + 85 + 85) / 6 = **85.5** → rounds to 85.
**Calibrated composite**: (86 + 82 + 78 + 89 + 84 + 84) / 6 = **83.8** → rounds to 84.
**Delta: –1 overall, concentrated in Sprint-plan realism (–4).**

### 4.2 Self-assessment specificity

Justifications at §14 are specific (not generic praise): "FEAT-12 could be more specific about the Korean pre-announcement ex-date quirk"; "FEAT-18 ETF comparison lacks specific tracking-error calc methodology"; "Sprint 3 carries FEAT-05 + FEAT-08 + FEAT-09 + FEAT-19... could slip by 1 sprint." The document self-diagnoses the exact weakness that my calibration re-surfaces — the agent is intellectually honest.

**L1.5 verdict: PASS.** Self-score 85 is +1 above calibration. Within normal estimation noise. The inflation pattern is concentrated in Sprint-plan realism; not a generalized optimism bias but a specific blind spot around Sprint 0 scope and Sprint 3 concurrency.

---

## 5. L2 — Adversarial Review (Independent Judgment)

### 5.1 Per-dimension scoring

| Dimension | Score | Evidence |
|-----------|-------|----------|
| **Correctness** | 83 | Most regulatory and technical claims verified against upstream research (R-1 personas ✓, R-2 tech stack ✓, R-3 regulatory constraints ✓, R-3 verification advisories ✓ all 8 incorporated). Sharp erosions: (a) HyperCLOVA X claims (Korea-hosted data residency, 50–200ms latency from Seoul, "native Korean law corpus") are asserted without upstream R-2 validation — R-2 does not cover HyperCLOVA X in detail; planning doc is reasoning from prior knowledge, which is a legitimate planning move but should carry a confidence tag; (b) The "34 features" count in exec summary contradicts downstream text (20 MVP + 18 supporting = 38); (c) "technical facilitator" legal framing is inherited from architect §9.3 without strengthening beyond the architect's honest hedge "not formally blessed by FSC" — HR-03 correctly defers to counsel. |
| **Clarity** | 87 | Document reads cleanly. Feature entries are consistent in shape. Sprint-plan table is scannable. Compliance checklist is decision-ready. Executive summary is dense (one long paragraph) but substantive. One-liner ("See every share you own... in won... zero prescriptions") is a genuinely crisp product positioning. |
| **Completeness** | 84 | 20 full-form MVP features + 18 compact infra features + sprint plan + DB migrations + 10 OpenAPI contracts + 29-item compliance checklist + 22-risk register + 12 HR points + recommendations on all 3 OQs. Deductions: no Playwright E2E scenario table (self-flagged as P-2 scope); no observability spec (metric names, SLO targets — self-flagged); FEAT-21 / FEAT-32 thin; no red-team budget; no quantitative PIPA fine-exposure model (self-flagged as P-3 scope). |
| **Consistency** | 85 | Architect ↔ planning citations check out on 10+ spot-checks: architect §3.6 Example 2 ↔ FEAT-03 acceptance criterion 1; architect §6.3 ↔ §6.3 endpoint list; architect §7.1.3 ↔ FEAT-10 Gate treatment; architect §5.2 HOLDINGS ↔ §5.1 migration order; architect §10.4(a-e) ↔ sprint-plan fork language. R-1 persona priority (3.1 Consolidator primary) is reflected in FEAT-01..07 + 12 + 13 + 16 (Sprints 1–3); R-2 Next.js + NestJS + PostgreSQL + Redis + ap-northeast-2 is reflected at §4 Sprint 0. R-3 constraints honored: no MyData MVP, no FnGuide consumer exposure, no real-time KRX, Prescriptive-Advice Gate at §7 checklist items 9–13. One minor inconsistency: exec summary "34 features" vs §3 "20 features + 18 supporting = 38". |
| **Robustness** | 82 | Document withstands attack in most places. Erosions: (a) Sprint 0 scope (2 weeks for ~16 workstreams + 6 FTE is tight); (b) Sprint 3 concurrency (FEAT-05 + 08 + 09 + 19 — hand-calculated corpus for FEAT-08 FX math is a non-trivial QA load); (c) HR-03 broker-ToS sign-off on critical path to Sprint 4 — if counsel slips 2 weeks, Sprint 4 stalls; (d) HyperCLOVA X dependency is a single-vendor bet on data residency, with Claude-fallback only on "low confidence" tier; (e) Gate rule-based regex denylist uses a short pattern set — an adversarial prompter could bypass with euphemistic ("consider whether it would be prudent to...", "many investors with your allocation choose to...") — Stage 2 LLM classifier mitigates this but inherits LLM evaluation reliability as a new failure mode. |

**L2 dimension-weighted composite**: (83 + 87 + 84 + 85 + 82) / 5 = **84.2 → 84**

### 5.2 Adversarial Review — Four Reviewer Perspectives

#### 5.2.1 Founder-CTO reviewer (execution feasibility)

**What works**: The persona-first sequencing (Consolidator Sprints 1–3 → Optimizer 4–5 → Beginner 6) is the right product-strategy call given R-1's market gap argument. FEAT-03/04 manual entry in Sprint 1 is the lowest-regulatory-risk on-ramp — if every other plan element slipped, a Consolidator user could still add transactions and see a portfolio value. The fork §10.4(a) strategy of building KIS + Kiwoom + NH in parallel and converging to top-2 is smart (hedges ToS risk + broker-API-gap risk) — the fact that Sprint 4 explicitly starts with 3 parallel adapter streams and converges to KIS + Kiwoom + NH-fast-follow is realistic. CSV import in Sprint 3 as a fallback for the consolidation value proposition is the right hedge against HR-03 broker-ToS slippage.

**What concerns me**:

1. **Sprint 0 is overloaded.** Two weeks × 6 FTE = 12 engineer-weeks of capacity. Sprint 0 scope: monorepo setup + AWS Seoul (ECS Fargate + RDS + TimescaleDB + ElastiCache + S3 + KMS + Secrets Manager) + CI/CD pipeline + ESLint custom rule for monetary math + Feature Registry module + Gate skeleton + OAuth (Kakao + Naver) + step-up 간편인증 + PIPA Consent Center + minor-age flow + admin kill-switch + Command Palette + Chat Drawer + Form Generator + DART client + KRX adapter + audit WORM + ISMS-P baseline. Generous estimate: 15+ engineer-weeks. Realistic: 18–20 engineer-weeks. This slips Sprint 0 by 1–2 weeks with ~60% probability — which then compresses later sprints. **Mitigation**: the doc acknowledges risk; §12 Risk #15 flags velocity miscalibration; I'd have liked a smaller "Sprint 0 core" (just Feature Registry + Gate + OAuth + Kill-switch) with the other infra deferred to Sprint 0.5 / Sprint 1 concurrent.

2. **Hidden critical path: HR-02 legal counsel retainer.** Sprint 0 entry criteria explicitly require signed retainer (line 530). The §10.3 budget envelope says "KRW 50–80M for counsel" — but top-tier Korean fintech firms may take 2–4 weeks to onboard, run conflict checks, and kick off the first memo. If Founder hasn't initiated retainer BEFORE the 2-week Sprint 0 window, Sprint 0 starts compromised. Planning doc flags this (HR-02, line 1129) but the timing risk could be sharper.

3. **ISMS-P "baseline" in Sprint 0 is fuzzy.** ISMS-P baseline = evidence-collection setup = could be 30 minutes or 3 days. Line 528 says "ISMS-P baseline checklist established; DPO designation deferred until MAU > 10K." Establishing a checklist is light work; collecting evidence is continuous. Reading charitably: checklist-only in Sprint 0. The doc means this — line 666 "ISMS-P evidence collection: DevOps + PM, continuous" — but the Sprint 0 exit criterion (§4 Sprint 0) doesn't include ISMS-P, which is consistent and honest.

4. **"Demo-able outcomes" — are they actually demo-able or aspirational?** Spot-check Sprint 2 exit (lines 566–572): "Dashboard shows live portfolio value refreshing every 60s via WebSocket" — this assumes KRX delayed adapter is reliably populating stock_prices hypertable with 60s latency at MVP load. If KRX open-data portal has reliability gaps (architect §11 Risk #5), the 60s refresh is aspirational. Sprint 3 exit: "Performance widget shows TWR with FX-impact breakdown; numbers match hand-calculated corpus" — this depends on a "20+ scenario hand-calculated corpus" existing by end of Sprint 3 (FEAT-08 acceptance criterion). If the corpus isn't written in Sprint 0/1, Sprint 3's exit depends on a deliverable not explicitly scoped earlier. **Fix**: add "FX-corpus authoring (20+ scenarios)" to Sprint 1 scope.

5. **Broker fork Sprint 4 = 3 parallel adapters + FEAT-10 + FEAT-11 + FEAT-30 — five workstreams in 2 weeks with 6 FTE.** That's 3 backend + 2 frontend + 1 DevOps distributed across 5 concurrent threads. It works IF the fork converges early (end of Sprint 4 week 1) and the losing adapter team rolls into FEAT-10/11 support. Plan is silent on this mid-sprint re-allocation. **Fix**: explicit Sprint 4 Day-6 fork-convergence ceremony in P-2.

**Founder-CTO sub-score**: 80 (tight but achievable with named risks tracked weekly).

#### 5.2.2 Legal/Compliance reviewer (regulatory accuracy)

**What works**: All 8 R-3 verification advisories are incorporated:
1. PIPA 10% — correctly dated 2026-09-11 at line 884 ✓
2. FnGuide consumer-exposure prohibition — correctly out-of-scope MVP (§2.3 item 6) with FnGuide Data Feed as POST-08 option ✓
3. Counsel budget re-bracketed — KRW 50–80M range at line 1100, KRW 10–20M retainer + memos ✓
4. AML/특정금융정보법 scope — HR-08 explicit counsel memo required; §7 item 15 "[HUMAN REVIEW]" ✓
5. 5% 대량보유 — FEAT-32 passive-surface feature ✓
6. 신용정보법 beyond MyData — consent granularity at §7.2 + consent_required schema field (architect §3.2) ✓
7. Minor-age consent — FEAT-38 + HR-07 ✓
8. Per-feature license matrix — inherited from architect §7.6 ✓

The 4-stage Gate (rule → LLM classifier → rewrite → refuse → audit) is the strongest compliance mechanism in the architecture and is reflected in 29-item checklist items 9–13.

**What concerns me**:

1. **HyperCLOVA X data-residency claim is asserted but not verified.** §13.2 claims HyperCLOVA X is "Korea-hosted (Naver Cloud Seoul)" with "~50–200ms latency from Seoul." Naver Cloud does host HyperCLOVA X instances in Korea, and this is a plausible claim consistent with public Naver Cloud Platform documentation — but R-2 does not contain this research, and the planning doc does not cite a Naver Cloud SLA or contract term. Legally this matters: if the actual Naver Cloud API routes data through non-Korea regions for load balancing, the PIPA cross-border-transfer rationale (the entire reason for choosing HyperCLOVA X over Claude) collapses. **Fix**: HR-01 should be expanded to include "verify HyperCLOVA X data-residency contractually" before Sprint 0 start. Advisory.

2. **Gate rule-based regex denylist has obvious bypass vectors.** Architect §7.1.3 Stage 1 regex: `/(팔|매수|매도|buy|sell|rebalance to|target allocation.*of)/i`. Euphemistic prescriptions bypass: "consider whether it would be prudent to reduce your Samsung exposure", "many investors in your position choose to...", "your current allocation is more aggressive than..." — none hit the regex. Stage 2 LLM classifier is meant to catch these, but the LLM classifier itself has false-negative risk. §12 Risk #18 flags this (NEW risk, Critical impact, Medium probability). Mitigation: "Fork §10.4(c) resolved by S3; 500-prompt corpus S3; red-team S6." Right strategy but aggressive timeline — red-team at S6 is pre-launch only; quarterly cadence starts post-launch. A single production week with a false-negative could produce exactly the kind of testimony/log that an FSC inquiry pivots on.

3. **"Technical facilitator" broker-API framing is honest but load-bearing.** Architect §9.3 line 1251: "Legal characterization: 'technical facilitator' pattern per industry practice (not formally blessed by FSC — per verification report correction, framed honestly in risk register)." HR-03 defers KIS / Kiwoom / NH ToS interpretation to legal counsel by end of Sprint 3. This is correct process. Risk: counsel may conclude one or more brokers do NOT permit user-credential flow in their ToS — which would gut FEAT-06/07 (Sprint 4) and force CSV-only for broker coverage. Planning doc partially hedges (CSV in Sprint 3 as fallback) but loses the "auto-sync" differentiator. Advisory: P-2 should add contingency branches per broker.

4. **Minor-age "guardian 간편인증 + e-sig" — does this exist in Korean practice?** HR-07 flags this for legal sign-off correctly. 간편인증 is widely used by minors' guardians for things like 학교안심밴드 and banking account openings, so the premise is plausible. But PIPA Art. 22-2 specifically requires "verifiable legal-representative consent" — whether 간편인증 + e-sig on a self-attested guardianship claim meets "verifiable" is a question for counsel. The doc (line 1134) flags this correctly. Correct handling.

5. **AML scope memo (HR-08) analytical premise.** The premise: MVP does not custody funds, does not execute trades → outside 특정금융정보법 scope. This is correct for 특정금융정보법's primary focus (AML reporting for fund-transfer entities). BUT: the moment the app adds any subscription-billing flow via a PG (which will happen around launch/monetization), light KYC obligations appear on the PG side (not ours). The planning doc's HR-08 disposition is correct. Advisory: P-3 should articulate the AML trigger matrix (what new feature triggers which AML obligation).

6. **"KRW 500M capital for MyData" and "KRW 250M capital for 투자자문업" numbers check out** against R-3 §1.2 and §4.1. Trigger metrics for MyData self-license (§13.3: MAU ≥ 50K AND D30 ≥ 40% AND ARR ≥ KRW 2B AND Series A) are deliberately all-four-must-hold. This is conservative to the point of "never" — arguably defensible for a pre-product-market-fit startup, but if Consolidator traction hits 50K MAU fast (R-1 §2.1 positions this as the largest unmet need), the doc has no trigger for parallel MyData evaluation. Recommend: add an OR-branch "ARR ≥ KRW 2B regardless of MAU" or "Series A closed" as MyData trigger independent of retention/MAU thresholds.

**Legal sub-score**: 85 (stronger than Founder-CTO; R-3 advisories thoroughly incorporated; residual risks correctly flagged as HR-items).

#### 5.2.3 Downstream-Consumer reviewer (handoff readiness)

**Can P-2 start without clarification?** Yes. §9.1 locks 6 inputs (20-feature list, 6-sprint cadence, compliance checklist, team assumptions, fork points, API contracts). §9 subsections for P-3/I-1/I-2/I-3/I-4 are present. P-2 can sequence stories within sprints immediately.

**Can I-1 scaffolding start?** Mostly yes. §9.3 lists 10 TDD-first modules. Feature Registry seed data is spec'd (§5.2 — 38 rows inserted via versioned migration). DB migration order is FK-dependency-correct (§5.1). Missing: the custom ESLint decimal-arithmetic rule needs its own spec (architect §11 Risk #9 / planning §12 Risk #9 flags it; no rule-spec appended) — I-1 will have to design that rule. Advisory.

**Can I-2 (Dashboard) start?** Mostly yes. §9.4 lists Widget Slots for FEAT-01/02/13; Command Palette over all 38 Feature Registry entries; Chat Drawer risk-gated; CSV importer for Kiwoom at minimum; broker credential flow for KIS at minimum. Thin but sufficient. Advisory: I-2 team would benefit from a Widget layout mockup (which I-2 itself produces per P-2 cascade).

**Can I-2 (Dashboard) specifically start on Feature Registry + Palette + Chat Drawer + 3 widgets?** Yes, provided I-1 has delivered the Feature Registry module + OAuth + kill-switch + Form Generator. The per-widget API contract is defined (§6.3 endpoints 5-10). The Gate ON/OFF logic is clear from each feature's advisory_risk flag.

**Testability of acceptance criteria** — I audited 10 randomly-selected criteria:
- FEAT-01 #2 "p95 server response < 200 ms" → testable via load-test fixture ✓
- FEAT-05 #7 "Detection heuristic accuracy ≥ 95% on labeled test corpus of 50+ real statements" → testable, requires corpus curation ✓
- FEAT-08 #5 "20+ hand-calculated scenarios passes exactly to 2 decimal places" → testable, requires corpus ✓ (and this corpus is the non-trivial deliverable flagged in 5.2.1 concern #4)
- FEAT-10 #2 "50 permitted + 50 prescriptive examples in curated CI test corpus" → testable, requires Gate corpus ✓
- FEAT-13 #4 "Latency from DART publish to widget ≤ 15 min p95" → testable ✓
- FEAT-16 #5 "Downloadable tax-reporting CSV (filing aid) — NOT a completed 신고서" → testable (CSV existence + absence of 신고서-specific fields) ✓
- FEAT-18 #3 "Highlights lowest expense ratio, lowest tracking error (labels only — no 'pick this one')" → testable (UI component inspection + copy-text diff vs forbidden phrases) ✓
- FEAT-26 (PIPA export) #N/A (compact form) — needs manual acceptance criteria from architect §6.3 ✗ thin
- FEAT-21 (Educational Q&A Chat, advisory_risk=true) — compact form, no criteria → I-3 team must derive ✗ thin

**Downstream sub-score**: 84 (strong on full-form features; weak on compact-form features for I-3).

#### 5.2.4 Consistency with Architecture & Research

**Planning ↔ Architecture**: 10 cross-citations spot-checked, all resolve:
- Planning §1 "architect §2–§3" → architect §2 (System Architecture) + §3 (Feature Registry Schema) ✓
- Planning FEAT-03 criterion 1 "architect §3.6 Example 2" → architect lines 403–434 Example 2 (portfolio.add_transaction) ✓
- Planning §5.1 "architect §5.1 ERD + §5.2 notes + §5.4 Redis patterns" → architect §5.1 (ERD) + §5.2 (table notes) + §5.4 (Redis patterns) ✓
- Planning §6.3 endpoint #7 (concentration) "architect §7.1.3 stage 5" → architect §7.1.3 audit stage ✓
- Planning §8.3 BrokerAdapter "architect §9.3" → architect §9.3 abstract interface ✓
- Planning Sprint 4 fork §10.4(a) → architect §10.4(a) (broker adapter coverage) ✓
- Planning FEAT-07 criterion 5 "read-only: BrokerAdapter has NO order-placement method" → architect §9.3 "read-only MVP; no order placement" ✓

No contradictions found. Planning adds sprint calendar, OpenAPI detail, compliance checklist — does not alter architecture.

**Planning ↔ R-1 personas**: ✓ 3.1 Consolidator as primary in §2.1 one-liner + FEAT-01..07 persona_primary=3.1 + Sprint 1–3 sequencing. 3.2 Optimizer secondary in Sprints 3–5 (FEAT-09, 10, 11). 3.3 Beginner in Sprint 6 (FEAT-17, 21).

**Planning ↔ R-2 tech stack**: ✓ Next.js 15 (R-2 §1.2) + NestJS 11 (R-2 §2.2) + PostgreSQL 16 (R-2 §3) + TimescaleDB + Redis 7 + AWS ap-northeast-2 at §4 Sprint 0 scope.

**Planning ↔ R-3 constraints**: ✓ No MyData MVP (R-3 §4.1 Option C) + §2.3 out-of-scope item 5 + §13.3 MVP-no-MyData. ✓ No FnGuide consumer exposure (R-3 §5.1 per verification) + §2.3 out-of-scope item 6. ✓ No real-time KRX (R-3 §3.1) + §2.3 out-of-scope item 4 + POST-01. ✓ Prescriptive-Advice Gate as §7 checklist items 9–13 + §4 Sprint 0 deliverable. ✓ PIPA 10% ceiling 2026-09-11 at §7 item 7. ✓ All 8 R-3 verification advisories incorporated.

**Consistency sub-score**: 88 (strongest dimension; the planning doc is genuinely synthesized, not merely juxtaposed).

### 5.3 What held up under attack

- Feature Registry as single SOT — schema-driven extensibility is load-bearing and the planning doc respects the architect's schema without mutation.
- Prescriptive-Advice Gate 4-stage pipeline (rule → LLM → rewrite → refuse → audit) with 50-forbidden + 50-permitted CI corpus is a concrete, testable compliance artifact — not theater.
- Persona-sequenced sprints reflect R-1 market findings truthfully.
- Compliance checklist 29-item × (Owner / Sprint / Status / Evidence) is decision-ready.
- HR-01..HR-12 with Decision / Deciding Role / Deadline / Dependency is genuinely operable.
- "Information, not advice" boundary is honored throughout — FEAT-10 (concentration), FEAT-11 (risk metrics), FEAT-14..17 (tax), FEAT-20 (target drift) all flagged `advisory_risk: true` with Gate ON.
- Decimal-arithmetic discipline (decimal.js + ESLint rule) is repeatedly invoked at FEAT-08, Sprint 1 risk, §9.3 I-1 module spec.
- CSV import as broker-API fallback is the right defense against HR-03 slippage.
- Multi-broker fork §10.4(a) hedges ToS risk rather than betting on one.

### 5.4 Where adversarial pressure erodes the score

1. **Sprint 0 scope-compression risk** (~60% probability of 1–2 week slip).
2. **HR-03 legal-counsel critical path to Sprint 4** (broker ToS sign-off is pre-requisite).
3. **HR-02 retainer signing before Sprint 0** (onboarding + conflict-check lead time).
4. **HyperCLOVA X residency claim un-cited** (single-vendor LLM bet for Gate + Chat).
5. **Gate regex-only Stage 1 has euphemism bypass vectors** (mitigation relies on Stage 2 LLM + red-team).
6. **Sprint 3 4-feature concurrency** (FEAT-05, 08, 09, 19 is the classic slip load).
7. **FEAT-21/32 compact form lacks testable criteria** (I-3 inference required).
8. **MyData trigger quadruple-AND is so conservative it approaches "never"** (no ARR-only or Series-A-only path).
9. **Exec summary "34 features"** vs "20 MVP + 18 supporting = 38" (minor inconsistency).
10. **FX corpus authoring (20+ scenarios) not explicitly scoped to a sprint** (FEAT-08 acceptance depends on it; owner unclear).

**L2 verdict: PASS (84 composite)**.

---

## 6. Advisory Notes for P-2 / I-1 (since PASS)

The following are not blocking; P-2 and downstream should be aware:

1. **Split Sprint 0 into Sprint 0a (1w) + Sprint 0b (1w)** or explicitly scope a 3-week Sprint 0 in P-2. The declared 2-week window for ~16 workstreams is aggressive for a 6-FTE team.
2. **Add "FX-calculation hand-corpus authoring (20+ scenarios)" to Sprint 1 scope** with owner (backend analytics specialist). FEAT-08's Sprint 3 acceptance depends on this.
3. **Add Sprint 4 Day-6 fork-convergence ceremony** (broker adapter winner selection) to P-2 sprint schedule. Re-allocate losing adapter team to FEAT-10/11 support.
4. **Expand HR-01 (LLM provider) to include HyperCLOVA X data-residency contractual verification** (Naver Cloud SLA terms + data-flow diagram in writing from Naver).
5. **P-2 should add per-broker contingency branches** for HR-03 (KIS permits / Kiwoom permits / NH permits → continue MVP plan; any rejection → CSV-only fallback + schedule amendment).
6. **Add FEAT-21 and FEAT-32 full acceptance criteria** to P-2 feature breakdown (both are advisory_risk=true but currently in compact table form).
7. **P-2 should spec the custom ESLint decimal-arithmetic rule** (name, allowed numeric types, pattern library for monetary columns).
8. **Add MyData OR-branch trigger**: "Series A closed OR ARR ≥ KRW 2B" as independent triggers, not only the all-four-AND conjunction. Prevents "traction without capital-efficient aggregation" trap.
9. **P-3 should quantify PIPA fine exposure** under both 3% and 10% ceilings against 2027/2028 revenue projections. Currently self-flagged as P-3 scope.
10. **P-3 should define red-team cadence and corpus-growth policy** for the Gate — quarterly red-team with corpus growing by ≥ 50 prompts/quarter post-launch.
11. **Harmonize "34 features" in exec summary** with downstream "20 MVP + 18 supporting = 38" (editorial fix, ~5 minutes).

---

## 7. Top 5 Strengths Validated

1. **R-3 advisory-incorporation is thorough**: all 8 items from verification-verify-R-3 report reflected in specific planning sections — not lip service.
2. **Feature Registry schema respected end-to-end**: planning doc cites architect's schema without mutation; every FEAT entry maps to architect's 13 required schema fields.
3. **Prescriptive-Advice Gate is concrete, not theatre**: 50+50 test corpus, 4-stage pipeline, audit-log WORM trigger, CI-enforced on every build (§4 Sprint 0 exit criterion 4).
4. **Persona-sequenced sprints are genuinely R-1-aligned**: Consolidator (3.1) features first and most numerous; Optimizer (3.2) secondary; Beginner (3.3) last — matches R-1 §2.1 market-gap analysis.
5. **HR-01..HR-12 operability**: every Human Review point has Decision + Deciding Role + Deadline + Dependency; not a wish-list but a gating mechanism.

## 8. Top 5 Risks / Gaps Found (Advisory)

1. **Sprint 0 scope vs. 2-week window** — high slip probability.
2. **HyperCLOVA X primary without upstream-verified residency claim** — single-vendor data-residency bet; R-2 didn't research it.
3. **HR-03 broker-ToS legal critical path into Sprint 4** — any broker rejection gut's FEAT-06/07.
4. **Gate regex denylist Stage 1 bypassable by euphemism**; Stage 2 LLM mitigates but LLM reliability becomes new failure mode; quarterly red-team not specified until post-launch.
5. **MyData self-license trigger quadruple-AND** is so conservative it risks "defer forever" given Korean retail-investor traction patterns.

---

## 9. Summary for Orchestrator

- **Verdict**: PASS WITH ADVISORIES
- **Overall score**: 84 / 100 (threshold ≥ 80; 4-point margin)
- **Per-gate breakdown**:
  - L0 Anti-Skip: ✓ PASS (all 14 sections, 3 OQs answered with recommendation + rationale + alternative, 20-feature density met, [HUMAN REVIEW] marked, no TODOs)
  - L1 Automated: ✓ PASS (markdown clean, DAG cycle-free, feature-entry fields complete for FEAT-01..20, 10 OpenAPI contracts, 29-item compliance checklist with owner/sprint/status/evidence, 12 HR points with deciding role + deadline). Minor issues: exec summary "34 features" vs "20+18=38" downstream; FEAT-21 + FEAT-32 compact form lacks testable criteria despite advisory_risk=true.
  - L1.5 pACS Calibration: ✓ PASS. Self 85 → calibrated 84 (−1). Inflation concentrated in Sprint-plan realism (self 82 → calibrated 78, −4). Self-assessment is genuinely specific, not generic praise.
  - L2 Adversarial: ✓ 84 composite (Correctness 83 / Clarity 87 / Completeness 84 / Consistency 85 / Robustness 82). Founder-CTO sub 80, Legal sub 85, Downstream sub 84, Consistency sub 88.
- **Top 3 validated strengths**: (a) R-3 verification advisories fully incorporated; (b) Feature Registry + Gate architecture is concrete and testable, not theatre; (c) R-1 persona priority reflected in sprint sequencing.
- **Top 3 weakness / attack findings (advisory, not blocking)**: (a) Sprint 0 scope vs 2-week window (slip risk); (b) HyperCLOVA X residency claim not upstream-verified; (c) Gate Stage 1 regex has euphemism bypass vectors and red-team cadence is pre-launch only.
- **Calibrated pACS delta**: self 85 → calibrated 84 (−1 overall; Sprint-plan realism −4; Clarity −2; Completeness −1; Compliance-actionability −1; Risk-register −1; Handoff-readiness −1). Pattern: systematic mild inflation of Sprint-plan realism; other dimensions are credibly self-assessed.
- **Handoff recommendation**: **PROCEED TO P-2 WITH ADVISORIES**. Attach the 11 advisories in §6 of this report to the P-1 → P-2 handoff envelope.
- **Verification output path**: `outputs/verification/output-verify-P-1-en.md`

---

*Verification performed by verification-lead agent with independent adversarial review. pACS self-score from planning-lead was not anchored; calibrated composite produced from independent L2 scoring plus consistency spot-checks against architect doc (10 citations resolved), R-1 personas, R-2 tech stack, R-3 regulatory constraints, and the R-3 verification report. Four adversarial reviewer perspectives (Founder-CTO / Legal-Compliance / Downstream-Consumer / Architecture-and-Research-Consistency) applied. Document PASSES the Planning-phase ≥ 80 threshold with a 4-point margin; 11 advisories attached for P-2 / I-1 downstream consumption.*
