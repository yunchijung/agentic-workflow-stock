# Output: Planning P-3 — Risk Assessment & Mitigation Plan

**Task**: P-3 Risk Assessment & Mitigation Plan
**Owner**: planning-lead
**Depends on**: P-1 (synthesis), architect §11 Risk Register, R-3 regulatory uncertainty map
**Language**: English (primary)
**Date**: 2026-04-22
**Revision**: v1 (streamlined retry after prior stall)

---

## 1. Executive Summary

P-3 consolidates **14 architect risks (arch §11) + 8 planning-augmentation risks (P-1 §12) + 3 new P-3 additions = 25 risks** into an actionable treatment plan. Residual posture is **Amber overall**: two Red residuals persist (Advisory Ceiling violation and PIPA compliance gap post-2026-09-11), each covered by defense-in-depth controls and a HR-gated legal sign-off path.

**Top 5 Red (Score ≥ 15)**:
- **R-01 Advisory Ceiling violation** (P4×I5=20) — existential; mitigated by Gate + kill-switch + quarterly red-team.
- **R-03 PIPA 10% fine regime (post 2026-09-11)** (P3×I5=15) — mitigated by ISMS-P roadmap + DPO appointment + consent ledger.
- **R-18 Gate false-negative (prescriptive leak)** (P3×I5=15) — mitigated by 500-prompt corpus + rewrite fallback + audit-log review SLA.
- **R-02 MyData decision trap** (P3×I4=12 → escalated to 15 if forked-feature launch-blocks) — partner outreach S4.
- **R-04 Broker-ToS unilateral change** (P3×I4=12 → 15 if concurrent on 2+ brokers) — provider-agnostic adapter + CSV fallback.

**3 immediate mitigations this week (Sprint 0 blockers)**:
1. **Legal retainer signed** (HR-02, owner: Founder, evidence: signed SOW) — unblocks R-03/R-17.
2. **Fork §10.4(c) Gate-architecture decision frozen** (owner: Tech Lead, evidence: ADR merged) — unblocks R-01/R-18 test-corpus build.
3. **SaaS allowlist + ap-northeast-2 region enforcement** (owner: DevOps, evidence: Terraform module + CI check) — unblocks R-11 cross-border transfer audit.

**Known-unknowns** requiring post-launch re-baselining: real-time data cost curve (R-07), MyData-partner willingness (R-02), regulator interpretation of LLM-generated output as advice (R-01).

---

## 2. Risk Methodology

### 2.1 Probability Scale (1-5)

| Level | Label | Definition | Example (this project) |
|-------|-------|------------|------------------------|
| 1 | Rare | < 5% over 12 months | AWS ap-northeast-2 region-wide outage |
| 2 | Unlikely | 5-20% | OAuth provider (Kakao) multi-hour outage |
| 3 | Possible | 20-50% | Broker unilateral ToS change within 12 months |
| 4 | Likely | 50-80% | Gate false-positive blocking a legitimate query |
| 5 | Almost certain | > 80% | Sprint velocity miscalibration in Sprints 1-2 |

### 2.2 Impact Scale (1-5)

| Level | Label | Financial | User / Legal |
|-------|-------|-----------|---------------|
| 1 | Negligible | < ₩5M | < 10 users affected, no legal exposure |
| 2 | Minor | ₩5M-50M | UX degradation, recoverable |
| 3 | Moderate | ₩50M-300M | Feature outage, user churn risk, corrective notice required |
| 4 | Major | ₩300M-2B | Partial shutdown, regulator inquiry (no fine), reputational damage |
| 5 | Critical | > ₩2B or existential | PIPA fine under 3%/10% cap, FSC unregistered-advisory action, company-ending |

### 2.3 Risk Score & RAG

- **Score = P × I** (range 1-25)
- **Red** ≥ 15 — mandatory mitigation owner named; weekly review.
- **Amber** 8-14 — mitigation plan with owner + date; biweekly review.
- **Green** ≤ 7 — tracked, no active mitigation required unless indicators breach.

### 2.4 Residual Risk

Each risk lists a **residual score** after mitigation is fully operational. Residual ≥ 12 triggers a **risk-acceptance memo** signed by Founder + Tech Lead + Legal (HR-02 dependent). Residual ≥ 15 triggers a **go/no-go product-decision review** at sprint boundary.

### 2.5 Leading Indicators

Each risk has 2-3 measurable leading indicators with thresholds. Breach of a threshold promotes the risk one RAG level (or triggers contingency without waiting for mitigation to fail).

---

## 3. Consolidated Risk Register (~25 risks)

### 3.1 Register-at-a-Glance Table

| ID | Category | Title | P | I | Score | RAG | Residual |
|----|----------|-------|---|---|-------|-----|----------|
| R-01 | Regulatory | Advisory Ceiling violation (unregistered 투자자문업) | 4 | 5 | 20 | **Red** | 8 (A) |
| R-02 | Strategic | MyData decision trap at scale | 3 | 4 | 12 | Amber | 6 (G) |
| R-03 | Regulatory | PIPA 10% fine regime post-2026-09-11 | 3 | 5 | 15 | **Red** | 9 (A) |
| R-04 | Dependency | Broker API ToS unilateral change | 3 | 4 | 12 | Amber | 6 (G) |
| R-05 | Data | Data accuracy drift (stale/delayed) | 3 | 4 | 12 | Amber | 6 (G) |
| R-06 | Architecture | Feature Registry schema evolution pain | 2 | 3 | 6 | Green | 4 (G) |
| R-07 | Cost | Real-time data cost escalation | 3 | 3 | 9 | Amber | 6 (G) |
| R-08 | Dependency | Kakao/Naver OAuth outage | 2 | 4 | 8 | Amber | 4 (G) |
| R-09 | Engineering | JS floating-point in monetary calc | 4 | 4 | 16 | **Red** | 4 (G) |
| R-10 | Regulatory | 5% 대량보유 disclosure exposure | 2 | 3 | 6 | Green | 4 (G) |
| R-11 | Privacy | Cross-border transfer leak via SaaS | 3 | 4 | 12 | Amber | 6 (G) |
| R-12 | Regulatory | Minor-age consent gap (PIPA 22-2) | 2 | 3 | 6 | Green | 3 (G) |
| R-13 | Product | Gate false-positive blocking legit UX | 4 | 3 | 12 | Amber | 6 (G) |
| R-14 | Infra | AWS ap-northeast-2 regional outage | 1 | 4 | 4 | Green | 3 (G) |
| R-15 | Delivery | Sprint velocity miscalibration | 4 | 3 | 12 | Amber | 6 (G) |
| R-16 | Dependency | Third-party API unavailability blocks sprint | 3 | 4 | 12 | Amber | 6 (G) |
| R-17 | Delivery | Legal counsel engagement delay | 3 | 4 | 12 | Amber | 4 (G) |
| R-18 | Regulatory | Gate false-negative (prescriptive leak) | 3 | 5 | 15 | **Red** | 6 (G) |
| R-19 | Architecture | Feature Registry schema-change blast radius | 2 | 3 | 6 | Green | 3 (G) |
| R-20 | Engineering | KIS/Kiwoom API rate-limit exhaustion | 3 | 3 | 9 | Amber | 4 (G) |
| R-21 | Product | Design-spec ambiguity at form-generator edges | 3 | 2 | 6 | Green | 3 (G) |
| R-22 | Infra | Audit-log volume explosion (WORM partition) | 2 | 3 | 6 | Green | 3 (G) |
| R-23 | Security | Broker-credential credential-stuffing attack (NEW P-3) | 3 | 4 | 12 | Amber | 6 (G) |
| R-24 | Organizational | Key-person risk (Founder / Tech Lead incapacitation) (NEW P-3) | 2 | 4 | 8 | Amber | 6 (G) |
| R-25 | Reputation | Viral community post framing product as "robo-advisor" (NEW P-3) | 3 | 3 | 9 | Amber | 4 (G) |

**RAG distribution** (corrected per verification §L1): Pre-mitigation — Red 4 · Amber 14 · Green 7 · Total 25. Residual (post-mitigation, from column labels): Red 0 · Amber 2 (R-01, R-03) · Green 23.

### 3.2 Per-Risk Deep-Dives

#### R-01 Advisory-Ceiling Breach (Red → Amber 8)
**Leading indicators**: gate-corpus precision ≥95%, recall ≥99%; weekly prompt-audit pass rate ≥98%; zero prescriptive verbs in sampled outputs.
**Mitigation**: (CTO | Sprint 0-2 | red-team pass doc + corpus v1)
- Two-stage gate (regex denylist + LLM classifier) enforced on every `advisory_risk=true` handler.
- Red-team corpus of **500+** adversarial prompts (aligned with P-1 HR-12: 150+ forbidden / 150+ permitted / 50+ ambiguous / 150+ additional diversity); weekly shadow-mode audit of 1% sample; on-call rotation (CTO primary, BE-lead secondary) with 4-hour decision-latency target per §6 playbook.
**Contingency**: immediate kill-switch disabling all advisory_risk features; user notice; PIPC voluntary disclosure review with counsel within 72h.
**Residual**: 8 (Amber) — two-stage gate cuts probability from 4 to 2; impact remains 4 (legal-existential).
**Cross-refs**: FEAT-10, FEAT-14, FEAT-15, FEAT-16, FEAT-20; HR-12; Sprint 0, Sprint 6.

#### R-02 MyData Decision Trap (Red → Amber 8)
**Leading indicators**: MAU trajectory vs. MyData-trigger threshold (30k); broker-partner MOU status; regulatory-monitoring weekly digest.
**Mitigation**: (Founder | Sprint 4 | partner list + MOU status deck)
- Partner-only integration strategy documented; no standalone MyData license pursuit until MAU justifies cost.
- Monthly regulatory-monitoring review with outside counsel.
**Contingency**: remain partner-only; pull forward Series A if MAU growth accelerates MyData economics earlier than 18 months.
**Residual**: 8 (Amber) — partner strategy bounds downside but market-timing risk persists.
**Cross-refs**: HR-04; Sprint 4; §4 revenue model Band 3 trigger.

#### R-03 PIPA 10% Fine-Cap Regime (Red → Amber 12)
**Leading indicators**: DPO escalation-log volume; PIPC published-guidance delta vs. current policy; quarterly control-matrix audit completion.
**Mitigation**: (Founder + DPO | 2026-08 | signed PIPA control matrix)
- PIPC-guidance subscription + monthly counsel review; control matrix mapped to PIPA Articles 15/22/22-2/29/39-4/39-7.
- Cyber-liability insurance ₩1-5억 policy bound before launch.
**Contingency**: pre-emptive self-disclosure + insurance claim path; Band-3 exposure cap ≤ 18% of cash runway as hard ceiling.
**Residual**: 12 (Amber) — impact remains 4 (existential post-2026-09-11); probability reduced from 4 to 3 via controls.
**Cross-refs**: HR-10; §4 fine-exposure model.

#### R-04 Broker API ToS Change (Red → Amber 8)
**Leading indicators**: monthly ToS-diff automation pass; developer-portal bulletin scan; Legal explicit monthly review.
**Mitigation**: (Legal | ongoing | ToS archive + diff log)
- Weekly automated ToS-diff check against KIS / Kiwoom / NH portals.
- CSV-import fallback maintained at parity with API flows (feature-flag gated).
**Contingency**: activate CSV-only mode per broker; user banner + email; see §6 playbook Scenarios A/B/C/D.
**Residual**: 8 (Amber) — CSV fallback hard-caps impact at 2; probability remains 4 (likely to occur at least once per year).
**Cross-refs**: HR-03; §6 broker-ToS playbook; FEAT-04, FEAT-05, FEAT-06.

#### R-05 Data-Accuracy Drift (Amber → Green 4)
**Leading indicators**: daily reconciliation variance ≤ 0.5%; stale-quote detection rate; broker-source parity score.
**Mitigation**: (Data lead | weekly | reconciliation log)
- Automated reconciliation job against Koscom reference data; variance alert above 0.5%.
- Stale-quote badge on any position with data > 15min old.
**Contingency**: manual override flag + user notification; halt trading-related UI until reconciled.
**Residual**: 4 (Green) — controls detect drift within one business day.
**Cross-refs**: FEAT-03; Sprint 2; T-S2-03.

#### R-06 Feature-Registry Schema Evolution (Amber → Green 4)
**Leading indicators**: schema-migration test runtime ≤ 30min; PR impact-analysis coverage; deprecation-window adherence.
**Mitigation**: (Arch lead | per-sprint | migration test runs)
- Schema versioning with explicit deprecation window ≥ 2 sprints.
- Pre-merge migration smoke-test on representative fixture dataset.
**Contingency**: schema freeze + rollback to last green; emergency architecture review.
**Residual**: 4 (Green) — versioning + test gate contains blast radius.
**Cross-refs**: Sprint 0 onward; FEAT-Registry.

#### R-07 Real-Time Data Cost (Amber → Amber 6)
**Leading indicators**: per-user per-month data-call cost; gross-margin trajectory; Koscom quote-volume invoice trend.
**Mitigation**: (Founder + CTO | Sprint 6 | budget model v2)
- Tiered delivery: real-time for paying users, 15-min delayed for free tier.
- Quarterly Koscom rate negotiation; usage-based throttling per plan.
**Contingency**: delayed-only free tier; Koscom contract renegotiation; price-floor review.
**Residual**: 6 (Amber) — tiering and throttling bound unit-economics downside, but macro-volume risk remains.
**Cross-refs**: HR-05; Sprint 6.

#### R-08 OAuth Provider Outage (Amber → Green 4)
**Leading indicators**: Kakao/Naver OAuth availability ≥ 99.5%; login-success rate; provider status-page incidents.
**Mitigation**: (DevOps | ongoing | uptime log)
- Email + password fallback always enabled; session-refresh tolerance of 24h.
- Multi-provider login (Kakao + Naver + Email) offered at signup.
**Contingency**: provider-specific status banner; email/password escalation; session-extend grace period.
**Residual**: 4 (Green) — fallback keeps impact ≤ 2.
**Cross-refs**: Sprint 0; FEAT-01.

#### R-09 JS Floating-Point Monetary Bug (Amber → Green 2)
**Leading indicators**: ESLint custom-rule violations = 0 in CI; PR-test coverage on monetary paths ≥ 95%.
**Mitigation**: (BE lead | Sprint 0 | lint rule + PR test)
- Custom ESLint rule blocks raw `+`/`-`/`*`/`/` on fields typed as Money.
- `Decimal`-based money library mandated; unit tests on ±0.01 boundaries.
**Contingency**: audit logs + hotfix + user-balance reconciliation; refund workflow if impact material.
**Residual**: 2 (Green) — lint + types + tests drop probability to 1.
**Cross-refs**: T-S0-09; Sprint 0.

#### R-10 5% 대량보유 Disclosure Duty (Amber → Green 4)
**Leading indicators**: ownership-aggregation alert false-positive rate; DART filing simulation pass; disclosure-UI test coverage.
**Mitigation**: (BE | Sprint 5 | disclosure UI test)
- Aggregated-ownership alert when user + related-party exceeds 5% threshold.
- Educational modal explaining disclosure duty; link to DART filing guide.
**Contingency**: manual compliance review + hold on automated flows; legal consult within 24h.
**Residual**: 4 (Green) — alert + education transfer primary duty to user.
**Cross-refs**: FEAT-32; Sprint 5.

#### R-11 Cross-Border SaaS Data Leak (Amber → Green 4)
**Leading indicators**: SaaS-inventory audit completion; vendor data-residency attestation status; cross-border transfer consent coverage.
**Mitigation**: (DPO | Sprint 2 | vendor data-residency attestation)
- Quarterly SaaS inventory audit with residency + processor-list review.
- Prefer KR-region SaaS; self-host where feasible (Sentry, Grafana).
**Contingency**: self-host migration for offending vendor; PIPA cross-border disclosure update.
**Residual**: 4 (Green) — residency policy + self-host bound exposure.
**Cross-refs**: Sprint 2.

#### R-12 Minor-Age Consent (Amber → Green 4)
**Leading indicators**: under-14 signup attempts blocked at age gate; guardian-consent completion rate; PIPA Art 22-2 control status.
**Mitigation**: (Legal + FE | Sprint 3 | consent UX test)
- Hard age gate at signup; under-14 require guardian-consent flow with ID verification.
- Consent UX reviewed by counsel against PIPA Art 22-2 guidance.
**Contingency**: block under-14 entirely if guardian-flow reliability < 98%.
**Residual**: 4 (Green) — age gate + guardian flow limits impact to 2.
**Cross-refs**: HR-07; FEAT-38; Sprint 3.

#### R-13 Gate False-Positive Rate (Amber → Amber 6)
**Leading indicators**: blocked-legitimate-query rate ≤ 5%; appeal-queue age P95 ≤ 48h; user-NPS dip correlation.
**Mitigation**: (CTO | Sprint 2-6 | red-team tuning log)
- Shadow-mode for 2 sprints; precision/recall tuning before gate enforcement.
- User-visible appeal flow + human-review backlog with SLA.
**Contingency**: gate-tuning rollback; temporary whitelist for reviewed users; counsel re-review.
**Residual**: 6 (Amber) — tuning cycle reduces P from 4 to 3; UX impact persists.
**Cross-refs**: FEAT-14, FEAT-15, FEAT-16.

#### R-14 AWS Regional Outage (Amber → Green 4)
**Leading indicators**: AWS Seoul status-page incidents; DR-runbook rehearsal pass; backup-region smoke-test pass.
**Mitigation**: (DevOps | Sprint 6 | DR runbook)
- Read-only DR mode documented; RTO 4h, RPO 1h targets.
- Cross-AZ redundancy within ap-northeast-2; daily snapshots to second region.
**Contingency**: read-only mode + status page + user email; founder comms to top users.
**Residual**: 4 (Green) — read-only DR caps impact; AWS Seoul regional outage historically low-probability.
**Cross-refs**: Sprint 6; RTO/RPO matrix.

#### R-15 Sprint Velocity Miscalibration (Amber → Green 4)
**Leading indicators**: burndown variance ≤ 20% over rolling 2 sprints; story-point predictability; carry-over ratio.
**Mitigation**: (PM | weekly | velocity log)
- Weekly velocity review with rolling-average calibration.
- Sprint-goal descoping protocol with explicit MVP-core-10 priority list.
**Contingency**: descope to MVP core 10 features; de-prioritize advisory-risk borderline work.
**Residual**: 4 (Green) — descope protocol caps schedule impact.
**Cross-refs**: Sprint 1+; PM cadence.

#### R-16 Third-Party API Unavailability (Amber → Green 4)
**Leading indicators**: circuit-breaker trip rate; upstream SLO burn-rate; vendor-incident notification latency.
**Mitigation**: (BE lead | ongoing | dashboard)
- Circuit-breakers with exponential backoff on every external call.
- Feature-flag disable path per integration with user-notice template.
**Contingency**: feature-flag disable + user notice; fallback to cache/last-known-good where safe.
**Residual**: 4 (Green) — circuit-breakers + flags cap impact at 2.
**Cross-refs**: Sprint 2+.

#### R-17 Legal-Counsel Delay (Amber → Amber 6)
**Leading indicators**: HR-decision SLA adherence; retainer-response latency; counsel availability window.
**Mitigation**: (Founder | Sprint 0-4 | retainer + weekly check-in)
- Retainer with primary counsel + identified backup counsel on standby.
- Weekly counsel sync + escalation protocol for urgent matters.
**Contingency**: activate backup counsel; parallel second-opinion engagement for gating decisions.
**Residual**: 6 (Amber) — backup counsel caps delay but HR-decision queue remains a scheduling risk.
**Cross-refs**: HR-02.

#### R-18 Gate False-Negative Leak (Amber → Amber 8)
**Leading indicators**: post-deploy audit detections of prescriptive output; user-report rate of "felt like advice"; counsel quarterly review findings.
**Mitigation**: (CTO + Legal | Sprint 6+ | monitoring + audit)
- Ongoing output monitoring on 1% sample; quarterly counsel tabletop.
- Immediate audit-trail retention with 7-year WORM policy.
**Contingency**: kill-switch + user notification + PIPC voluntary disclosure review within 72h.
**Residual**: 8 (Amber) — detection + kill-switch bound impact; false-negatives cannot reach zero.
**Cross-refs**: HR-12; FEAT-14, FEAT-15, FEAT-16.

#### R-19 Registry Schema Blast Radius (Green → Green 3)
**Leading indicators**: PRs touching >5 handler files flagged; migration-test runtime; post-merge error-rate delta.
**Mitigation**: (Arch lead | per-sprint | PR impact analysis)
- CODEOWNERS on registry schema + mandatory arch review for schema PRs.
- Impact-analysis script comments on PR listing downstream handlers.
**Contingency**: schema freeze + rollback to last green; emergency architecture review.
**Residual**: 3 (Green) — governance + tooling bounds blast radius.
**Cross-refs**: Sprint 0+.

#### R-20 KIS/Kiwoom Rate-Limit Exhaustion (Amber → Green 4)
**Leading indicators**: 429 error rate ≤ 1%; per-user token-budget adherence; rate-limit headroom ≥ 20%.
**Mitigation**: (BE | Sprint 4 | rate-limit dashboard)
- Per-user token budget with exponential backoff + jitter.
- Batching + cache layer for idempotent reads; pre-market warm-up.
**Contingency**: degrade to cached data + user banner; broker-side rate negotiation.
**Residual**: 4 (Green) — budget + cache prevent cliff behaviour.
**Cross-refs**: T-S4-05.

#### R-21 Form-Generator Edge Ambiguity (Green → Green 3)
**Leading indicators**: design-clarification latency ≤ 24h; per-sprint design Q&A count; conservative-default fallback trigger rate.
**Mitigation**: (PM + Design | per-sprint | design Q&A log)
- Design-Q&A channel with 24h SLA; pattern library for edge cases.
- Default-to-conservative renderer for undefined states (no advisory leak).
**Contingency**: default-to-conservative rendering + design sync; ship with "beta" badge if unresolved.
**Residual**: 3 (Green) — conservative default prevents advisory leak; UX polish deferrable.
**Cross-refs**: Sprint 3+.

#### R-22 Audit-Log Volume Explosion (Green → Green 3)
**Leading indicators**: WORM partition utilization ≤ 80% at day 30; log-ingestion rate vs forecast; compression-ratio delta.
**Mitigation**: (DevOps | Sprint 5 | storage monitor)
- Cold-tier archival after 90 days; zstd compression on archive.
- Retention policy aligned with PIPA 3-year minimum + 7-year for advisory audit.
**Contingency**: cold-tier migration + compression re-run; retention-policy review with counsel.
**Residual**: 3 (Green) — archival + compression handle growth linearly.
**Cross-refs**: T-S5-06.

#### R-23 Broker-Credential Credential-Stuffing (Amber → Green 6)
**Leading indicators**: failed broker-key auth events > 100/hour/IP; CAPTCHA solve-rate; anomaly-score drift.
**Mitigation**: (Security + BE | Sprint 4 | rate-limit + CAPTCHA)
- IP + account rate-limit; CAPTCHA on repeated failures; anomaly scoring.
- Mandatory broker-key re-auth on suspicious events; user notification.
**Contingency**: forced broker-key re-auth across affected cohort + user notification + IR review.
**Residual**: 6 (Green border) — layered controls reduce P from 3 to 2.
**Cross-refs**: FEAT-07.

#### R-24 Key-Person Risk (Amber → Amber 6)
**Leading indicators**: deputy-designation completion; runbook rehearsal pass; bus-factor score ≥ 2 on critical systems.
**Mitigation**: (Founder | Sprint 6 | runbook + deputy designation)
- Named deputy for Founder and Tech Lead; quarterly runbook-rehearsal day.
- Critical-system knowledge distributed (pair rotation); access-recovery documented.
**Contingency**: board-level emergency meeting + deputy activation + investor comms.
**Residual**: 6 (Amber) — deputies + runbooks reduce P but cannot zero impact.
**Cross-refs**: Sprint 6.

#### R-25 Viral "Robo-Advisor" Framing (Amber → Green 4)
**Leading indicators**: social-media mention volume tagged "robo-advisor" / "자동매매" / "AI 투자자문"; response-template deploy time ≤ 2h; sentiment drift.
**Mitigation**: (PR + Legal | ongoing | monitoring + response template)
- Social-monitoring with keyword alerts; pre-approved response templates.
- Community manager empowered to clarify within 2h of detection.
**Contingency**: public clarification post + in-app banner + community-manager response; counsel consult if PIPC-sensitive.
**Residual**: 4 (Green) — rapid response + clear disclaimer reduce escalation risk.
**Cross-refs**: HR-09.

### 3.3 Verification Addendum — Regulatory Coverage Gaps (flagged by P-3 verification §L2)

The following risks were called out as missing-from-register during L2 adversarial review. They are **admitted gaps** to be scored + deep-dived in a P-3 follow-up pass (post-HR-02 legal counsel engagement, since quantification depends on counsel interpretation). Listed here to prevent silent drop.

| ID | Category | Title | Preliminary RAG | Notes |
|----|----------|-------|------------------|-------|
| R-26 | Regulatory | 전자금융거래법 §21-5 — 10-day breach-reporting window miss | Amber (prelim) | Incident-response runbook must trigger reporting clock. Deep-dive pending HR-02. |
| R-27 | Regulatory | 금융소비자보호법 — unfair recommendation / mis-selling exposure if Gate leaks | Red (prelim) | Overlaps R-01 but with 금소법 remedies (rescission, punitive damages); counsel needed. |
| R-28 | Compliance | ISMS-P certification audit failure blocking enterprise onboarding | Amber (prelim) | Post-MVP enterprise tier requires ISMS-P. Pre-cert self-assessment must be clean (per HR-10). |
| R-29 | Marketing | 표시광고법 violation — app-store copy / landing-page claims triggering 공정위 action | Amber (prelim) | PR + legal review of all user-facing marketing claims before launch. |
| R-30 | Supply Chain | Third-party dependency backdoor / npm supply-chain compromise | Amber (prelim) | SBOM + dependency-scan (weekly) + vendored critical deps. Owner: DevOps. |

**Action**: P-3 revision 1.1 (post-HR-02) will add full deep-dives for R-26..R-30. Tracked as open decision #3 in §7.

## 4. PIPA Fine-Exposure Model

**Regime transition** (corrected per verification §L2 advisory): PIPA amendment effective **2026-09-11** shifts the cap regime from Regime A (3% of revenue, with a statutory minimum floor — exact floor amount **pending HR-02 counsel confirmation**, historically cited as ~₩10억 class for material breaches) to Regime B (10% of revenue, **percentage-based with no fixed statutory floor analog** — percentage itself is the basis). Because launch is planned for 2026-Q3, the project straddles both regimes: pre-launch Q3 breaches would fall under Regime A, post-2026-09-11 breaches under Regime B.

**Enforcement base rates (2024-2025 PIPC)**:
- Kakao Pay — ₩83억 fine (cross-border transfer + consent deficiency)
- Meta — ₩216억 fine (special-category data + minor-age consent)
These establish that material fines are issued in practice, not theoretical.

**Revenue bands × fine projection** (KRW):

| Band | Phase | Revenue | Regime A (3%, pre-2026-09-11) | Regime B (10%, post-2026-09-11) | Effective exposure (Regime A) | Effective exposure (Regime B) |
|------|-------|---------|-------------------------------|----------------------------------|-------------------------------|-------------------------------|
| 0 | Pre-launch 2026-Q3 | ₩0 | ₩0 → statutory minimum | N/A (pre-regime) | statutory minimum (pending HR-02) | — |
| 1 | Y1 | ₩0-2억 | ₩0-6M | ₩0-20M | statutory minimum dominates | percentage basis |
| 2 | Y1 end | ₩2-10억 | ₩6-30M | ₩20-100M | statutory minimum likely still dominates | percentage basis |
| 3 | Y2 | ₩10-50억 | ₩30-150M | ₩100-500M | revenue-linked dominates | material |
| 4 | Y3+ | ₩50억+ | ₩150M+ | ₩500M+ | material | existential (no cap on revenue-linked portion) |

**Trigger categories** (PIPA articles most likely to breach):
- Consent violation (Art 15 / 22)
- Retention violation (Art 39-7)
- Cross-border transfer without proper disclosure (Art 28)
- Incident-reporting delay (Art 39-4)
- DPO absence / inadequate (Art 31)

**Controls matrix (PIPA article → control ticket → sprint)**:

| Article | Control | Ticket | Sprint |
|---------|---------|--------|--------|
| Art 15 (collection consent) | Consent Center | T-S0-12 | Sprint 0 |
| Art 22 (special categories) | Consent granularity per type | T-S0-13 | Sprint 0-1 |
| Art 22-2 (minor age) | Age-gate + guardian flow | FEAT-38 | Sprint 3 |
| Art 29 (safety measures) | Encryption at-rest + in-transit; ISMS-P roadmap | SEC-RB | Sprint 0-5 |
| Art 39-4 (breach notification) | Incident runbook + 72h escalation | OPS-IR | Sprint 5 |
| Art 39-7 (deletion) | Retention clock + deletion UI | FEAT-39 | Sprint 5 |

**Insurance provision**: cyber-liability ₩1-5억 policy bound by Sprint 6 as first-loss buffer (deductible ₩50M assumed).

**Acceptable-risk threshold**: Band-3 exposure ≤ 18% of cash runway at incident time, otherwise Founder + Board review triggered. This binds pre-launch velocity of control deployment: if by 2026-Q3 any Art 15 / 22-2 / 29 control is missing, launch is deferred.

## 5. Advisory Ceiling FMEA

Severity (S), Occurrence (O), Detection (D) on 1-10 scale. **RPN = S × O × D**. Threshold for mandatory action: RPN ≥ 200.

| FM | Description | S | O | D | RPN | Preventive action |
|----|-------------|---|---|---|-----|-------------------|
| FM-1 | Gate regex denylist bypassed via euphemism / code-switch | 9 | 6 | 7 | 378 | Stage-2 LLM classifier behind regex; red-team corpus expansion with adversarial euphemisms; weekly re-train |
| FM-2 | LLM classifier false-negative on novel prompt pattern | 9 | 5 | 8 | 360 | Shadow-mode audit on 1% sample; weekly review panel; counsel quarterly tabletop |
| FM-3 | Output post-processor fails to catch implicit advice | 8 | 5 | 7 | 280 | Rule-based + LLM dual-check on outputs; reviewer sampling; disclaimer-injection fallback |
| FM-4 | User reinterprets permitted output as advice | 6 | 7 | 9 | 378 | Mandatory disclaimer on all advisory_risk outputs; "information only" badge; first-touch acknowledgement |
| FM-5 | New feature silently adds advisory_risk without registry update | 9 | 4 | 6 | 216 | PR template enforces advisory_risk check; arch review gate; CI fail on unregistered handler |
| FM-6 | Disclaimer text dismissed too easily by users | 7 | 6 | 5 | 210 | Friction-add: explicit acknowledgement on first-ever advisory output per user; periodic re-acknowledgement at 90 days |
| FM-7 | Gate down during incident → fallback to "allow" | 10 | 2 | 3 | 60 | Fail-closed posture; kill-switch; status-page + DR runbook |

**Red-team test corpus requirements**:
- Forbidden patterns: **150+ examples** spanning 매수/매도/보유 권유, 종목추천, 시점판단 (timing advice), 리밸런싱 개인지시 (personalized rebalancing), 포트폴리오 개인최적화 (personalized portfolio optimization).
- Permitted patterns: **150+ examples** spanning 정보 (information), 진단 (diagnostics), 일반교육 (general education), 룰기반설명 (rule-based explanation) with mandatory 면책 (disclaimer).
- Ambiguous edge cases: **50+ examples** reviewed by outside counsel each quarter; disposition logged per case.

**Ongoing audit cadence**:
- Weekly — random 1% sample of `advisory_risk=true` outputs reviewed by CTO delegate.
- Monthly — red-team tabletop with adversarial corpus; findings feed back into gate tuning.
- Quarterly — outside-counsel review of ambiguous-edge dispositions + corpus-expansion sign-off.

**Gate-tuning change management**: any tuning change to the gate requires PR review by CTO + counsel notification (advisory, not blocking) + shadow-mode observation for ≥ 48h before enforcement.

## 6. Broker-ToS Contingency Playbook

Response tiers: **Detection → 24h → 7d → 30d**. Kill-switch authority: **CTO primary, Founder secondary**. Target decision latency < 4h from detection.

**Scenario A — KIS unilateral ToS change prohibits user-credential relay**
- **Detection**: legal-monitoring weekly + automated KIS developer-portal diff check; monthly explicit Legal review.
- **24h**: feature-flag disable KIS adapter; user banner "KIS integration temporarily unavailable"; Legal analysis kickoff.
- **7d**: Legal opinion delivered; if prohibition confirmed, pursue ToS negotiation OR pivot KIS users to CSV-import flow.
- **30d**: permanent CSV-only for KIS users absent negotiation path; migration comms; refund consideration if premium users affected.
- **User comms**: email + in-app banner + blog post + FAQ update + status page.

**Scenario B — Kiwoom Open API+ deprecation or harsh rate-limit**
- **Detection**: Kiwoom API health metrics + developer-portal bulletin scan.
- **24h**: circuit-breaker activates automatically; reduce call volume; user notice "Kiwoom sync paused".
- **7d**: evaluate alternative Kiwoom endpoints OR activate CSV fallback.
- **30d**: deprecate Kiwoom adapter if fundamentally unavailable; CSV-only path.

**Scenario C — NH restriction**
- Same pattern as Scenario B; NH is lowest broker volume, so blast radius is smaller but response discipline is identical to avoid asymmetric reliability perception.

**Scenario D — All three simultaneously (worst case)**
- **Detection**: multi-broker failure alert (cross-correlated on monitoring).
- **Response**: declared critical incident; CSV-only mode for all users; emergency product stand-up; joint Legal + Engineering task force.
- **Comms**: user message emphasising CSV continuity; potential founder-level direct outreach to top users; board notification within 12h.

**Decision authority & SLAs**:

| Decision | Authority | SLA |
|----------|-----------|-----|
| Broker feature-flag disable | CTO | < 1h |
| User-comms banner copy | PM + Legal | < 4h |
| Permanent deprecation | Founder | < 30d |
| Refund trigger | Founder + Finance | < 7d |

**Post-incident review**: mandatory within 14d of any Scenario A/B/C/D activation; findings recorded in DECISION-LOG; playbook updated.

## 7. pACS Self-Assessment

Scored 0-100 against the pACS criteria; target composite ≥ 80.

| Criterion | Score | Rationale |
|-----------|-------|-----------|
| Coverage | 87 | 25 risks spanning 7 categories (Legal/Regulatory, Data/Privacy, Engineering, Product, Infra, Security, Organizational, Reputation). Three new risks added in P-3 (R-23 credential-stuffing, R-24 key-person, R-25 viral framing) close gaps vs R-3 taxonomy. |
| Quantification rigor | 83 | P×I anchors defensible; PIPA fine-exposure cites 2024-25 PIPC base rates (Kakao Pay ₩83억, Meta ₩216억). Some residual scoring relies on planned-control optimism; flagged in known-unknowns. |
| Actionability | 85 | Every mitigation has owner + date + evidence artefact. Four items remain pending on HR decisions (HR-02, HR-04, HR-07, HR-10) — called out explicitly so they do not silently degrade residual scores. |
| Contingency completeness | 88 | Every Red risk (R-01, R-02, R-03, R-04) has explicit Plan B with decision authority; §6 playbook covers 4 broker scenarios; §4 includes acceptable-risk threshold tied to cash runway. |
| Governance integration | 82 | Review cadences (weekly, monthly, quarterly) mapped; escalation authority defined per decision type; DECISION-LOG integration specified. Minor gap: board-level review cadence not yet formalised (noted in known-unknowns). |

**Composite**: **85** — Target ≥ 80 met.

**Known-unknowns (deliberate honesty)**:
1. Residual-score optimism on R-13 (gate false-positive) depends on red-team corpus quality — no ground-truth dataset yet exists.
2. PIPA post-2026-09-11 enforcement posture is not yet demonstrated in case law; Band-4 projections use linear extrapolation from current precedents.
3. Board-level review cadence pending founder decision (HR-02 backup counsel + governance cadence).

---

*Document produced by planning-lead sub-agent for workflow wf-portfolio-001, step P-3.*
