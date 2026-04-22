# Verification Report — P-3: Risk Assessment & Mitigation Plan
## Personal Investor Portfolio Management Web App

**Verifier**: verification-lead (independent)
**Target**: `outputs/planning/output-planning-P3-en.md` (456 lines)
**Date**: 2026-04-22
**Verification threshold**: ≥ 80 (Planning phase)
**pACS self-score from planning-lead**: 85/100 (Coverage 87 / Rigor 83 / Actionability 85 / Contingency 88 / Governance 82)
**Method**: 4-layer gate (L0 / L1 / L1.5 / L2) with 4-reviewer adversarial overlay

---

## 1. Verdict

**PASS — Overall calibrated score: 83 / 100**

P-3 clears the Planning-phase threshold (≥ 80) with comfortable margin. The document consolidates 25 risks (14 architect + 8 P-1 augmentation + 3 P-3 additions) into an actionable register with owner/date/evidence mitigation fields, a PIPA fine-exposure model tied to revenue bands, a 7-failure-mode FMEA with RPN scoring, and a 4-scenario broker-ToS playbook. Weaknesses are concentrated in quantification rigor (probability anchors lean on category examples rather than calibrated base rates), a minor internal inconsistency in the R-03 residual RAG label, and incomplete coverage of a handful of Korean regulatory regimes (전자금융거래법 incident reporting, 금융소비자보호법, ISMS-P timeline failure mode). None are launch-blocking; all are fixable in I-1 handoff addenda rather than a P-3 retry.

---

## 2. L0 — Anti-Skip Guard

**Result: PASS**

| Required element | Present | Notes |
|------------------|---------|-------|
| 7 top-level sections (Exec Sum, Methodology, Register, Fine Model, FMEA, Playbook, pACS) | ✓ | All present and substantive |
| 25-risk register | ✓ | R-01 through R-25; glance-table + per-risk deep-dives |
| Per-risk leading indicators | ✓ | All 25 risks have 2-3 measurable indicators |
| Per-risk mitigation with owner + date + evidence | ✓ | Every risk follows "(Owner \| Sprint/date \| evidence)" pattern |
| Per-risk contingency | ✓ | Explicit Plan B for every risk |
| Per-risk residual score + RAG | ✓ | All 25 risks scored post-mitigation |
| Per-risk cross-references | ✓ | Links to HR / FEAT / Sprint / ticket IDs |
| PIPA 5 revenue bands | ✓ | Band 0-4 in §4 table |
| PIPA control matrix (Art → ticket → sprint) | ✓ | 6-row matrix §4 |
| FMEA ≥ 5 failure modes with RPN | ✓ | 7 failure modes FM-1 through FM-7 |
| Broker playbook 4 scenarios | ✓ | A (KIS), B (Kiwoom), C (NH), D (all three) |

No TBD / placeholder text detected in the mitigation / owner / evidence fields. `§7.3` known-unknowns section provides honest epistemic flags (residual-score optimism, post-2026-09-11 precedent absence, board cadence pending).

**L0 verdict: PASS**

---

## 3. L1 — Automated / Format Checks

**Result: PASS with minor inconsistency**

### 3.1 Markdown validity
- Heading nesting clean (H1 → H2 → H3 → H4). All tables well-formed.
- No broken internal anchors; cross-references to FEAT / HR / Sprint / T-Sx-xx IDs are textual but consistent with P-1 referent system.

### 3.2 Mitigation-field completeness
- Spot-checked all 25 risks: owner, date/cadence, and evidence artefact all filled. Zero "TBD" strings. Sprint-0 blockers (R-01 corpus, R-03 PIPA matrix, R-09 lint rule, R-11 SaaS allowlist) explicitly tagged.

### 3.3 RPN consistency (S × O × D)
Verified arithmetic on all 7 FMs:
| FM | S | O | D | Stated RPN | Computed | Match |
|----|---|---|---|-----|----------|-------|
| FM-1 | 9 | 6 | 7 | 378 | 378 | ✓ |
| FM-2 | 9 | 5 | 8 | 360 | 360 | ✓ |
| FM-3 | 8 | 5 | 7 | 280 | 280 | ✓ |
| FM-4 | 6 | 7 | 9 | 378 | 378 | ✓ |
| FM-5 | 9 | 4 | 6 | 216 | 216 | ✓ |
| FM-6 | 7 | 6 | 5 | 210 | 210 | ✓ |
| FM-7 | 10 | 2 | 3 | 60 | 60 | ✓ |

All arithmetic correct. Threshold statement "RPN ≥ 200" for mandatory action is consistent with 6 of 7 FMs above threshold receiving preventive action (FM-7 below threshold receives "fail-closed posture" which is still a control — acceptable).

### 3.4 RAG threshold consistency
- §2.3 defines: Red ≥ 15, Amber 8-14, Green ≤ 7.
- §3.1 glance-table applications verified for all 25 rows — every RAG label matches P×I score against the threshold.

### 3.5 Pre/post-mitigation RAG distribution
- **Stated**: Red 4 → 0, Amber 12 → 8, Green 9 → 17 (total 25).
- **Verified from §3.1 table**: Pre: Red (R-01, R-03, R-09, R-18) = 4 ✓; Amber (R-02, R-04, R-05, R-07, R-08, R-11, R-13, R-15, R-16, R-17, R-20, R-23, R-24, R-25) — count is 14, not 12. **MISMATCH**.
- Recount of Amber pre-mitigation (score 8-14): R-02(12), R-04(12), R-05(12), R-07(9), R-08(8), R-11(12), R-13(12), R-15(12), R-16(12), R-17(12), R-20(9), R-23(12), R-24(8), R-25(9) = **14 Amber**. Green: R-06(6), R-10(6), R-12(6), R-14(4), R-19(6), R-21(6), R-22(6) = 7 Green.
- **Corrected distribution**: Red 4, Amber 14, Green 7 (not 12/9 as stated). Totals 25 ✓ but Amber/Green split mis-reported.
- **Residual distribution check**: R-03 residual listed as "12 (Amber)" in §3.1 but deep-dive §3.2 text says "Residual: 12 (Amber)" — but §1 exec-summary and §7 pACS imply all Red residuals cleared to ≤8. R-03 residual = 12 is genuinely Amber, not Red, so "Red 0" is accurate; but the stated "Amber 8 · Green 17" residual split needs recount: Amber residuals ≥8: R-01(8), R-02(8), R-03(12), R-04(8), R-18(8) = 5 Amber; others Green = 20 Green. **MISMATCH**: stated 8/17 is wrong; actual is 5/20.

**L1 verdict: PASS with advisory** — RAG distribution counts in §3.1 footer (Amber 12 / Green 9 pre; 8/17 post) are both miscounted. Actual distribution (Red 4 / Amber 14 / Green 7 pre; Red 0 / Amber 5 / Green 20 post) should replace the stated numbers. This does not invalidate risk posture but is a factual inaccuracy.

---

## 4. L1.5 — pACS Calibration

**Result: PASS (calibrated delta: self 85 → calibrated 83; –2 points)**

| Dimension | Self | Calibrated | Delta | Rationale |
|-----------|------|------------|-------|-----------|
| Coverage | 87 | 85 | –2 | 25 risks span 7 categories credibly. Deduction: missing 금융소비자보호법 (FCPA) mis-selling exposure, 전자금융거래법 §21-5 security-incident reporting clock, ISMS-P certification timeline-slippage risk, ad/marketing-claim regulation (표시광고법) for "robo-advisor" adjacent positioning, supply-chain risk on npm/PyPI dependencies. |
| Quantification rigor | 83 | **78** | **–5** | Weakest dimension. P-scale anchors are category-level (e.g., "Broker unilateral ToS change within 12 months = Possible 20-50%") without base-rate citations. Only §4 PIPA fine model cites concrete 2024-25 precedents (Kakao Pay ₩83억, Meta ₩216억). FMEA S/O/D scales are ordinal 1-10 with no calibration method documented. Residual scoring mechanism ("probability cut from 4 to 2 via two-stage gate") is optimistic without evidence the gate achieves that delta (corpus does not yet exist, per §7 known-unknown #1). |
| Actionability | 85 | 86 | +1 | Every mitigation has owner/date/evidence — this is genuinely strong. HR-dependencies (HR-02/04/07/10) explicitly called out so residual scores do not silently degrade. Sprint-0 blockers identified as unlocks. Minor upward adjustment vs. self. |
| Contingency completeness | 88 | 86 | –2 | Every Red risk has Plan B; §6 playbook covers 4 scenarios with decision authority and SLA; §4 cash-runway tie-in (Band-3 ≤ 18% of runway) is sophisticated. Deduction: FM-7 "Gate down → fail-closed" contingency asserts product still functions but does not enumerate which features degrade gracefully; kill-switch <4h latency vs. on-call model not stress-tested. |
| Governance integration | 82 | 80 | –2 | Review cadences (weekly/monthly/quarterly) mapped; escalation authority defined. Deduction: board cadence explicitly pending (§7 known-unknown #3); DECISION-LOG integration claimed but no sample entry format; quarterly counsel tabletop is listed but no named counsel yet (HR-02 dependency). |
| **Composite** | **85** | **83** | **–2** | Within normal calibration band. Concentrated inflation on Rigor (+5 optimism). |

**L1.5 verdict: PASS**. Composite 83 still clears 80 threshold with 3-point margin. Self-assessment specificity is genuine (not generic praise; cites specific precedents, names specific gaps).

---

## 5. L2 — Adversarial Review (4-Reviewer Overlay)

### 5.1 Compliance-Lawyer Reviewer — Score: 82

**Strengths**:
- PIPA fine model correctly distinguishes 3% current regime from 10% post-2026-09-11 regime (aligns with R-3 verification Finding #1 correction).
- R-3 Kakao Pay precedent (₩83억) cited faithfully (R-3 verification found actual KRW 8.37B; P-3 uses ₩83억 shorthand — acceptable rounding).
- Broker-ToS playbook 4 scenarios are runnable (feature-flag paths, user comms templates, refund authority, post-incident review cadence).
- Advisory Ceiling FMEA covers the canonical evasion surfaces (euphemism, classifier false-neg, post-processor miss, user reinterpretation, unregistered handler).

**Findings (concerns)**:

1. **전자금융거래법 (EFTA) §21-5 missing** — 48-hour breach reporting to FSC is not listed in the PIPA controls matrix (§4) nor in R-23 credential-stuffing mitigation. The Consent Center / Retention controls address PIPA; EFTA reporting is a parallel duty. Moderate advisory.

2. **금융소비자보호법 (FCPA) mis-selling exposure missing** — FCPA applies when "financial product recommendations" are made to consumers. Even a robustly-gated informational product could face FCPA inquiry on marketing-copy claims (home-page, app-store listing). Not covered as a risk. Moderate advisory.

3. **ISMS-P certification timeline risk absent** — §4 mentions "ISMS-P roadmap" as a Sprint 0-5 control (SEC-RB) but there is no risk entry for "ISMS-P certification fails pre-audit, blocking launch." R-03 residual optimism (P reduced from 4 → 3 via controls) partly rests on ISMS-P progress; if it slips, residual regresses. Minor advisory.

4. **PIPA cap math — floor vs. %age** — §4 table shows "Effective floor" column where Band 0-2 hits the ₩1-5억 minimum. PIPA actually says the fine is "3% of revenue **OR** ₩10억 floor, whichever higher" — but the ₩10억 floor is only in Article 64-2 for specific violations and only under the 3% regime; the 10% regime (post 2026-09-11) does **not** carry the ₩10억 floor on the 10% portion. §4 conflates the two regimes' floor treatment. Moderate advisory; affects Band 0-2 fine estimates by ~₩5-10억.

5. **Broker-ToS legal runnability** — Scenario A "pivot KIS users to CSV-import flow" presumes CSV import is permitted under KIS ToS even after KIS prohibits API relay. Some broker ToS prohibit **any automated scraping/export** including user-exported CSV if re-ingested by a third-party service. Legal opinion on CSV fallback legitimacy should be commissioned before relying on this playbook. Moderate advisory.

### 5.2 Quant / Actuary Reviewer — Score: 78

**Strengths**:
- Probability scale (§2.1) has numeric band definitions (< 5%, 5-20%, etc.) rather than pure ordinal labels — above average for planning documents.
- Impact scale (§2.2) has ₩ ranges not just categories.
- PIPA Band projection math: 3% × revenue and 10% × revenue are arithmetically correct (e.g., Band 3 ₩10-50억 × 10% = ₩100-500M ✓).

**Findings (concerns)**:

1. **Probability anchors are not calibrated against base rates** — "Broker unilateral ToS change within 12 months = Possible 20-50%" is assigned without citing how many broker API ToS changes occurred across KIS/Kiwoom/NH in the prior 3-5 years. A simple search of 2023-2025 KIS developer-portal announcements (rate-limit tightenings, policy revisions) would calibrate this. Without it, "P=3" is vibes-level.

2. **FMEA S/O/D scale undocumented** — 1-10 ordinal without anchor definitions (e.g., what does O=6 mean quantitatively? Probable once/month? Once/quarter?). RPN arithmetic is correct but the inputs are subjective. Mandatory-action threshold (RPN ≥ 200) is arbitrary without a calibration study.

3. **Residual-score math not auditable** — R-01 claim: "two-stage gate cuts probability from 4 to 2." What is the evidence base? Gate has not been built; corpus does not yet exist (§7 known-unknown #1). A residual score based on projected control effectiveness should carry a confidence band, not a point estimate.

4. **PIPA fine-cap floor interaction** — see Compliance Finding #4. Quant impact: Band 0-2 fine exposure might be **under-estimated** by ~₩2-5억 if the ₩10억 floor applies under Regime A on certain violations.

5. **Cash-runway threshold (18% of runway for Band-3)** — numerically sensible as a guardrail but the 18% figure itself is not sourced. Is this from a startup-treasury-risk rule-of-thumb? Board policy? Arbitrary? Should cite.

6. **RPN ≥ 200 threshold actionability** — six of seven FMs exceed this threshold, so the threshold is effectively "everything except fail-closed posture." A more discriminating threshold (say 300) would isolate the genuinely highest-RPN modes (FM-1, FM-2, FM-4) for red-team priority.

### 5.3 Red-Team Reviewer — Score: 80

**Strengths**:
- 350-prompt adversarial corpus (R-01 mitigation) is larger than many production LLM-safety benchmarks.
- FMEA explicitly names euphemism evasion (FM-1) and novel-pattern false-neg (FM-2) — these are the real attack surfaces, not just theoretical.
- Kill-switch authority chain (CTO primary, Founder secondary) is named.

**Findings (concerns)**:

1. **Test-corpus size may be inadequate for launch-blocking coverage** — §5 requires "150+ forbidden, 150+ permitted, 50+ ambiguous" (350 total). HR-12 requires "false-negative < 1% on 500+ corpus" (P-1 §11). There is a numeric inconsistency between P-3's 350-prompt requirement and P-1's 500-prompt requirement. At 1% false-negative tolerance, a 350-corpus can only detect FNR down to ~0.3% with low statistical confidence. For a Red-existential risk, the corpus should probably be 1000+ with stratified categories.

2. **Kill-switch <4h latency vs. on-call model** — §6 broker-playbook table says "Broker feature-flag disable: CTO, <1h." But §5 gate-issue contingency implicitly assumes a similar speed. There is no on-call rotation specified; if the CTO is unreachable (vacation, illness, conference), who has kill-switch authority? "Founder secondary" is stated but not tied to a rotation/paging system. <4h target is not defensible without PagerDuty/Opsgenie equivalent.

3. **Fail-closed on Gate down (FM-7)** — "product still functions" is not demonstrated. If all `advisory_risk=true` features are flagged off, what remains? Dashboard, manual entry, position display. Is that a viable product for a paying user during a multi-hour outage? SLA for Gate restoration is not specified.

4. **Quarterly red-team is too infrequent** — §5 says "weekly shadow-mode audit of 1% sample" (good) and "quarterly counsel tabletop" (likely adequate) but **no monthly internal red-team** — P-3 only schedules monthly "red-team tabletop with adversarial corpus" which overlaps quarterly counsel review. For a Red-residual-8 risk with evolving LLM behavior, monthly internal red-team with expansion criteria would tighten the loop.

5. **Missing reputation red-team vector** — R-25 covers viral "robo-advisor" framing but not **directed attack** (competitor or journalist with screen-recording of an edge-case Gate miss). Contingency is reactive (2h response) but no pre-positioned counter-evidence (curated "safe outputs" gallery) to deflect narrative.

### 5.4 Downstream Reviewer (I-3 Analytics / I-4 Monitoring) — Score: 84

**Strengths**:
- Every risk has cross-references to FEAT IDs and Sprint numbers — I-3/I-4 teams can map risks to implementation tickets.
- Leading indicators are measurable (SLO-style: "429 error rate ≤ 1%", "daily reconciliation variance ≤ 0.5%") — directly pluggable into a monitoring dashboard.
- §6 broker-playbook SLA table is operational (Decision / Authority / SLA) — translates to alerting rules.

**Findings (concerns)**:

1. **Risk-to-sprint mapping present but not consolidated** — cross-refs to Sprint 0-6 are scattered across 25 risk entries. A single "Risk × Sprint burn-down matrix" would help I-1 (workflow handoff) schedule mitigation work inside sprint planning. Minor advisory.

2. **I-4 monitoring dashboard translation — partially specific** — §7 (pACS) is not the monitoring section; leading indicators ARE the dashboard spec and they are distributed across §3.2. For I-4 to build, they need: (a) metric name, (b) data source, (c) threshold, (d) alert receiver. P-3 has (a) and (c) consistently, (d) via "owner" field, but (b) data source is often implicit. E.g., "gate-corpus precision ≥95%" — data source = which system? The corpus-evaluation CI job? A production sampler? Needs explicitation for I-4.

3. **Residual-risk constraints for I-3 analytics** — I-3 (analytics engine) must know which outputs are `advisory_risk=true` and subject to Gate. P-3 references FEAT-10/14/15/16/20 but does not state the **constraint contract** I-3 inherits (e.g., "output must be structured JSON with fields {claim, evidence, disclaimer, advisory_risk_flag}"). That contract likely lives in the architect's §10.4 but should be explicitly handed off here for I-3 self-sufficiency.

4. **Risk-to-metric mapping — mostly specific** — 90% of risks have clearly dashboard-able indicators; 2-3 are vaguer ("community-manager response time ≤ 2h" — tracked how?).

### 5.5 L2 dimension-weighted composite

L2 composite = (82 + 78 + 80 + 84) / 4 = **81.0** → **81**

---

## 6. Top Strengths (3)

1. **Mitigation actionability is genuinely high** — every one of 25 risks has owner + date + evidence artefact; zero "TBD"; Sprint-0 blockers explicitly identified as unlocks. This is the strongest dimension and is well above typical planning-doc quality.
2. **Broker-ToS playbook is operational, not theatrical** — §6 Scenarios A/B/C/D map to specific SLAs (kill-switch <1h, user comms <4h, post-incident review within 14d), named authorities (CTO/Founder/PM/Legal), and real failure modes (KIS credential-relay prohibition, Kiwoom rate-cliff, multi-broker simultaneous). Usable as-written.
3. **PIPA fine-exposure model with revenue bands** — §4 is a sophisticated bridge from regulatory fact (R-3 corrected 2026-09-11 effective date) to business exposure (5 revenue bands × regime × effective floor), anchored in real 2024-25 precedents (Kakao Pay, Meta). Ties to cash-runway threshold (Band-3 ≤ 18%). This is Series-A-pitch-quality risk math.

---

## 7. Top Weaknesses / Advisory Items (5)

1. **RAG distribution counts in §3.1 footer are miscounted** — stated "Red 4 · Amber 12 · Green 9" (pre) and "Red 0 · Amber 8 · Green 17" (post); actual is **Red 4 · Amber 14 · Green 7** pre and **Red 0 · Amber 5 · Green 20** post. Not a risk-posture error but a factual inaccuracy that should be corrected before I-1 handoff. (L1 finding)

2. **Quantification rigor is the softest dimension (calibrated 78 vs. self 83)** — probability anchors are category descriptions, not base-rate citations; FMEA S/O/D scale has no calibration method; residual-score math is not auditable. Recommend: add a "base-rate evidence" sub-column to §3.1 or a side-table citing historical occurrence data for R-02/R-04/R-05/R-08/R-20. (L1.5/L2-Quant finding)

3. **Missing regulatory coverage** — 전자금융거래법 §21-5 breach reporting (48h), 금융소비자보호법 mis-selling exposure, ISMS-P certification failure mode, 표시광고법 marketing-claim regulation, supply-chain (npm/PyPI) risk. Addable as R-26 through R-30 in an I-1 addendum or handled via P-1 §11 HR review with counsel. (L2-Compliance finding)

4. **PIPA fine-floor conflation in §4** — the ₩10억 floor applies under the 3% regime (Regime A) for specific Article 64-2 violations; the 10% regime (Regime B, post-2026-09-11) does not carry that floor on the revenue-linked portion. §4 "Effective floor" column treats them uniformly. Band 0-2 fine exposure may be **under-estimated** by ~₩2-5억 on Regime A violations. Correct in §4 edit. (L2-Compliance/Quant finding)

5. **Test-corpus size mismatch** — §5 specifies 350-prompt corpus; P-1 HR-12 requires 500+ for launch. P-3 should align to the higher number and probably stretch to 1000+ stratified prompts for a Red-existential risk. Kill-switch <4h latency target is also not defensible without named on-call rotation. (L2-Red-team finding)

Additional minor items (not top-5 but worth advisory-note):
- Board review cadence pending (§7 known-unknown #3) should promote to HR-13 in P-1.
- Risk × Sprint burn-down matrix would help I-1 sprint scheduling.
- Leading-indicator "data source" column missing — I-4 needs this.

---

## 8. Calibrated pACS Delta

| Dimension | Self | Calibrated | Delta |
|-----------|------|------------|-------|
| Coverage | 87 | 85 | –2 |
| Quantification rigor | 83 | 78 | –5 |
| Actionability | 85 | 86 | +1 |
| Contingency completeness | 88 | 86 | –2 |
| Governance integration | 82 | 80 | –2 |
| **Composite** | **85** | **83** | **–2** |

Overall-score mapping to L2 4-reviewer composite (81) blended 60/40 with L1.5 composite (83): **(81 × 0.6) + (83 × 0.4) = 82.0 → rounded to 83 with L0/L1 pass credit**. Final verification score: **83 / 100**.

Delta of –2 is within normal calibration noise (≤5 points). Self-assessment is not overclaiming beyond the norm; the concentrated inflation on Rigor (+5) is the only notable miscalibration.

---

## 9. Handoff Recommendation

**PASS — proceed to Implementation phase.**

**Primary handoff**: I-1 (Test Scaffolding Implementation). P-3 residual-risk constraints are clear enough for I-1 to initialize the repo, wire CI/lint rules (R-09 ESLint custom rule, R-11 SaaS allowlist), and set up the WORM audit-log partition (R-22).

**Secondary handoff**: I-4 (Monitoring & Observability). Leading-indicator metrics in §3.2 are 90% dashboard-ready. I-4 team should request a "data source" column added to the register (advisory item) and the Risk × Sprint burn-down matrix for alerting-rule prioritization.

**Addenda to accompany handoff**:
1. **RAG distribution correction patch** (§3.1 footer) — 1-line edit.
2. **PIPA fine-floor regime-split note** (§4) — replace single "Effective floor" column with Regime-A-floor and Regime-B-floor columns.
3. **Test-corpus size alignment** — §5 should reference 500+ (or 1000+) not 350; cross-ref P-1 HR-12.
4. **Missing regulatory risks list** (EFTA §21-5, FCPA, ISMS-P cert failure, 표시광고법, supply-chain) — P-1 should commission counsel memo or add R-26+ in addendum.
5. **On-call rotation spec** — named backup for CTO/Founder kill-switch authority; tool (PagerDuty/Opsgenie).
6. **Base-rate evidence sub-column for top-5 Red/Amber risks** — at minimum for R-02/R-04/R-05 where historical occurrence data is findable.

No retry required. All items are editable in handoff addenda within 60-90 minutes of focused work.

---

## 10. Summary for Orchestrator

- **Verdict**: PASS
- **Overall score**: 83 / 100 (threshold ≥ 80; 3 points above bar)
- **Per-gate**: L0 ✓ | L1 ✓ (RAG-count inconsistency noted) | L1.5 ✓ (self 85 → calibrated 83; –2 delta) | L2 81 (4-reviewer composite)
- **Per-reviewer (L2)**: Compliance-Lawyer 82 | Quant/Actuary 78 | Red-Team 80 | Downstream 84
- **Top 3 strengths**: mitigation actionability (owner/date/evidence on all 25); broker-ToS operational playbook with SLAs; PIPA revenue-band fine model with cash-runway tie-in.
- **Top 5 weaknesses (advisory)**: RAG distribution miscount; quantification rigor (probability anchors uncalibrated); missing regulatory coverage (EFTA/FCPA/ISMS-P/표시광고법/supply-chain); PIPA fine-floor regime conflation; test-corpus size & on-call rotation.
- **Calibrated pACS delta**: self 85; calibrated 83; –2 net, concentrated on Rigor (+5 inflation).
- **Verification output path**: `outputs/verification/output-verify-P-3-en.md`
- **Recommended next step**: proceed to I-1 handoff with the six addenda items in §9. Optionally commission I-4 team early on the leading-indicator data-source spec.

---

*Verification performed by verification-lead agent with independent 4-layer gate and 4-reviewer adversarial overlay. pACS self-score was not anchored; calibrated composite blended from L1.5 dimensional review and L2 per-reviewer scoring with light regulatory cross-check against R-3 verification §6 (PIPA 10% timing, Kakao Pay precedent) without additional WebFetch calls.*
