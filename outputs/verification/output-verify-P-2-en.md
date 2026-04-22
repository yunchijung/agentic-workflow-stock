# P-2 Verification Report — Implementation Roadmap & Sprint Plan

**Target**: `outputs/planning/output-planning-P2-en.md` (415 lines)
**Gate**: Planning phase — threshold ≥ 80 / 100
**Claimed pACS**: 82.8 (A 86 / C 82 / R 72 / T 90 / CP 84)
**Verification method**: Independent 4-layer quality gate (L0 Anti-Skip, L1 Automated, L1.5 pACS Calibration, L2 Adversarial)

---

## 1. Verdict

**PASS WITH ADVISORIES — Overall score 81 / 100** (meets 80 threshold; 1.8-point downward calibration from the 82.8 self-score, driven by a counted ticket discrepancy and a Realism-axis overstatement of buffer).

The plan is publishable and sufficient for I-1 scaffolding to begin. Five advisory items (§5) must be tracked and addressed before Sprint 0 kickoff or during the first two sprints.

---

## 2. L0 — Anti-Skip Results

| Check | Result | Note |
|---|---|---|
| All 8 sections present and substantive | PASS | §1 ExecSummary, §2 Assumptions, §3 Sprint backlog (0–6), §4 Critical Path, §5 Testing, §6 Deployment, §7 HR Integration, §8 pACS. Each section contains concrete content, not just headers. |
| Ticket total spans Sprint 0–6 | PASS | Sprint 0: 15, S1: 13, S2: 14, S3: 14, S4: 15, S5: 10, S6: 10. Grand total = **91 tickets**. |
| Each ticket has ID / Role / SP / Depends / AC / Links | PASS | All 91 rows include every column. |
| Critical path identified | PASS | §4 presents a 10-node Mermaid chain from T-S0-01 to T-S6-08 plus three parallel streams with float estimates. |
| HR integration table complete (12 items) | PASS | §7 maps HR-01 through HR-12 with Deadline Sprint, Blocked Tickets, and Fallback for each. |

**L0 verdict: PASS.** No section skipped, no placeholder-only headers.

---

## 3. L1 — Automated Checks

| Check | Result | Note |
|---|---|---|
| Markdown structure valid | PASS | Headings, tables, fenced Mermaid block all parse. |
| Ticket IDs follow `T-S{n}-{nn}` | PASS | All 91 tickets conform (e.g., T-S0-01 … T-S6-10). |
| Dependency graph cycle-free | PASS | Dependencies point only backward in sprint order (e.g., S4 tickets depend on S0–S3); no forward or circular refs detected. |
| SP arithmetic per sprint | **MINOR DISCREPANCY** | Summing the tables: S0 = 73 SP, S1 = 45 SP, S2 = 55 SP, S3 = 58 SP, S4 = 66 SP, S5 = 45 SP, S6 = 41 SP. **Grand total ≈ 383 SP**, not the 420 SP claimed in §8 Realism justification. Each per-sprint total is comfortably below the stated 110 SP cap. |
| 12 HR items mapped to tickets | PASS | Each HR-NN appears in at least one ticket's `Links` column and in §7 table. |
| Ticket count reconciliation | **DISCREPANCY** | §1 Executive Summary says "**83 engineering tickets**"; §8 Completeness says "**~80 tickets**"; actual count is **91**. Internal inconsistency. |

**L1 verdict: PASS with 2 arithmetic/count advisories** (see §5 Advisory 1).

---

## 4. L1.5 — pACS Calibration

Self-scores vs. independent calibration:

| Axis | Self | Calibrated | Delta | Rationale |
|---|---|---|---|---|
| Actionability | 86 | 86 | 0 | Tickets are indeed pick-up-and-code ready. Role, SP, AC, Depends are all concrete. |
| Completeness | 82 | 80 | −2 | 91 tickets cover every FEAT-ID and HR-ID, but three P-1 Sprint 6 items are only partially covered at ticket level: FEAT-17 (ISA/IRP), FEAT-20 (target drift is covered by T-S6-02, but the target-allocation input flow is missing a ticket), and FEAT-26 (data export — PIPA signed URL) is absent from the Sprint 6 backlog despite being in P-1 §4 Sprint 6 exit criteria #3. |
| Realism | 72 | **68** | −4 | The §8 justification claims "420 SP vs 600 capacity → 30% buffer." Independent recount gives **383 SP** (see L1). However, the **600-SP capacity figure assumes 5 full-time engineers × 6 sprints × 25 SP**, yet §2 lists **4 full-time engineers** (2 BE + 2 FE; DevOps and PM are also 1.0 FTE but PM does not carry engineering SP). Using 5 full-time engineers (4 + DO) × 25 × 7 sprints including S0 = 875 SP capacity — but Sprint 0 is largely DevOps/plumbing, so effective engineering-SP capacity for S1–S6 is closer to **4 eng × 25 × 6 = 600** as claimed. Buffer is therefore ~36% (383/600), which is **more generous than claimed**. The downward adjustment is driven by the fork-duplication cost in S2 (T-S2-11 + T-S2-12 = 10 SP burned on a pick-one outcome) and the Gate red-team growth curve, which understates first-team-fintech calibration overhead. |
| Traceability | 90 | 91 | +1 | Every ticket has a `Links` column; HR cross-ref table (§7) is clean; critical-path nodes reference ticket IDs. Best axis in the document. |
| Critical-Path Accuracy | 84 | 82 | −2 | The Mermaid chain is plausible but mislabels a few nodes: node B says "T-S0-05 Gate Stage 1" (correct) but node C reads "T-S1-03 Manual Position Entry" — T-S1-03 is actually the audit-log writer for transactions; the manual position entry primitive is T-S1-01 (`transactions` schema + CRUD API). Similarly node E says "T-S3-02 CSV Import Samsung" but T-S3-02 is CSV import pipeline (not Samsung-specific). Labels are sloppy though the chain shape is correct. |

**Composite calibrated**: (86 + 80 + 68 + 91 + 82) / 5 = **81.4** → **81**.

**Delta**: −1.8 points vs. self-score 82.8. Still clears the 80 threshold.

**Honesty check on Realism=72**: The self-assessment correctly identifies Realism as the weakest axis and acknowledges the first-time-fintech velocity risk. However, the buffer math is presented in a way that masks the fork-duplication and calibration-overhead costs. Verdict: **directionally honest, numerically loose.**

---

## 5. L2 — Adversarial Review (Four Perspectives)

### 5.1 Founder-CTO Perspective

- **91 tickets in 14 weeks feasible?** With 4 engineers + 1 DevOps (ignoring PM/LC engineering time), that is ~2.3 ticket-closures per engineer per sprint, which is reasonable given the 1–8 SP range. **Realistic.**
- **Sprint 0 density**: 15 tickets / 73 SP spanning Terraform, Feature Registry, Gate skeleton, OAuth + PIPA + kill-switch + DART + KRX + audit log + ISMS-P + load test. That is a **very tight** 2 weeks for a first-time team. Distribution by role: DO = 21 SP, BE1 = 26 SP, BE2 = 13 SP, FE1 = 5 SP, PM+LC = 3 SP, FE2 = 0. **FE2 is idle in Sprint 0** — opportunity to pull in UI component-library foundation work. Also BE1 at 26 SP exceeds the 25-SP soft cap for a single engineer. **Advisory: rebalance BE1→BE2 by 3 SP and activate FE1/FE2 on design-system scaffolding.**
- **Parallel broker adapters Sprint 4 with team size**: 3 adapters (KIS, Kiwoom, NH) at 8+8+5 = 21 SP run simultaneously by "BE-Fork-KIS / BE-Fork-Kiwoom / BE-Fork-NH". §2 team has only 2 backend engineers; the fork roles imply **borrowing BE1+BE2 plus one additional pair of hands** (likely FE1 rotating or contract help). The plan does not name who fills the third fork slot. **Advisory: name the third fork engineer or drop NH fork to Sprint 5 entirely (already the fallback).**
- **Critical path validates?** Chain length ~10 serialized items over 14 weeks means ~1.4 weeks of float between critical items — reasonable. Biggest risk is T-S6-05 red-team 500+ → T-S6-06 launch checklist → T-S6-08 prod deploy compressed into Sprint 6's final 3 days.

### 5.2 Legal / Compliance Perspective

- **HR integration map correct?** Mostly, with one concerning shift:
  - **HR-09 Advisory disclaimer**: P-1 §11 sets deadline at **end of Sprint 2**. P-2 §7 keeps Sprint 2 deadline and ties to T-S2-14 (disclaimer drafted at Sprint 2) and T-S3-05 (UI integration Sprint 3). Aligned.
  - **HR-11 Sprint-0 exit sign-off**: P-1 sets deadline end of Sprint 0. P-2 §7 instead labels HR-11 as "Korean disclaimer copy — legal review of every user-facing risk notice" with Sprint 3 deadline. **This is a substitution, not a mapping.** P-1 HR-11 = "Sprint-0 exit sign-off (skeleton quality bar)" by Tech Lead + PM. The P-2 table has **renamed HR-11** and omitted the original Sprint-0 exit sign-off as a distinct review item. The Executive Summary (§1) does reference "HR-11 sign-off captured" at D0+14d, which matches the original P-1 meaning — so the §7 table entry is inconsistent with §1 and with P-1. **Advisory (High): fix §7 HR-11 row to match P-1 definition; relocate "Korean disclaimer" to a new HR item or merge into HR-09.**
- **Gate red-team at Sprint 6 vs. P-1 verification advisory "pull earlier"**: P-2 does split red-team into three milestones: T-S4-14 (v1, 100 prompts), T-S5-10 (v2, +200 prompts focused on tax/dividend), T-S6-05 (500+ final). This addresses the "pull earlier" advisory from P-1 verification. **Well-handled.**
- **AML scope HR-08 ticket timing**: P-1 sets HR-08 (AML scope memo) deadline at end of Sprint 0. P-2 §7 **moves HR-08 to Sprint 4** and reframes it as 금융소득종합과세 advisory framing. This is a **category switch**: P-1 HR-08 is AML (특정금융정보법); P-2 HR-08 is tax framing. **The AML scope memo is effectively dropped from the plan.** Advisory (High): either restore HR-08 AML or add a new HR item and renumber accordingly.
- **PIPA minor-consent HR-07**: P-1 deadline end of Sprint 0; P-2 §7 moves HR-07 to Sprint 4 and reframes as pricing model. Same category switch as HR-08. **The HR table in P-2 §7 has been silently renumbered relative to P-1.** This is the single most significant compliance-trace risk in the document.

### 5.3 Downstream (I-1 Team) Perspective

- **Can I-1 scaffolding start from these tickets without more clarification?** Mostly yes.
  - Monorepo stack (Next.js 15 + NestJS 11 + Prisma + TS 5.x) is named.
  - Terraform scope (VPC + ECS + RDS PG16 + TimescaleDB + ElastiCache + S3 + KMS) is named.
  - Feature Registry seed size (38 rows) matches FEAT-01..38.
  - Gate Stage 1 (regex) + Stage 2 (LLM classifier stub) is decomposable.
- **TDD surface clear?** §5 Testing names five TDD-mandatory components and coverage thresholds (≥95% finance math, ≥99% recall Gate). Clear enough for `tdd_enforcer.py` to key off.
- **Gaps I-1 will hit**:
  - No ticket for the **target-allocation input UI/API** (drift monitor T-S6-02 assumes it exists).
  - No ticket for **PIPA data export (FEAT-26)** despite Sprint 6 exit #3 in P-1.
  - Labeled CSV corpus (≥100 files Kiwoom/KIS/NH) is a Sprint 3 entry criterion but **no ticket owns the corpus labeling work** — it is assumed available.
  - `docs/code-convention.md` is referenced but not produced by a ticket.
  - **Advisory: add tickets for target-allocation CRUD (Sprint 5), PIPA data export (Sprint 6), CSV corpus labeling (Sprint 2 or pre-Sprint-3), and code-convention.md authorship (Sprint 0).**

### 5.4 Consistency with P-1

| Check | Result |
|---|---|
| Every sprint cites P-1 §4.N | PASS — each Sprint heading in §3 references `P-1 §4 Sprint N`. |
| Fork points from P-1 §10.4 preserved | PARTIAL — §10.4(a) CSV forked/converge Sprint 2→3: preserved (T-S2-11, T-S2-12, T-S3-01). §10.4(a) KIS/Kiwoom/NH: preserved in Sprint 4 (T-S4-02..04, T-S4-15). **§10.4(c) Gate architecture fork** mentioned in P-1 Sprint 0 is not explicitly represented as a fork in P-2 — only a single T-S0-05 "rule-based Stage 1 + LLM classifier stub". **§10.4(d) intent-classifier vs. RAG for Chat Drawer** (P-1 Sprint 5 fork-close) is absent from P-2. **§10.4(e) TWR-vs-MWR presentation** (P-1 Sprint 6 fork-close) is absent from P-2. |
| HR deadlines match P-1 §11 | PARTIAL — HR-07 and HR-08 silently renumbered (see §5.2 above); HR-11 redefined. HR-01, HR-02, HR-03, HR-06, HR-09, HR-12 all match. |
| Feature IDs + advisory_risk gates preserved | PASS — every FEAT-ID appears in a ticket's `Links` column; advisory-risk features (FEAT-10, FEAT-11, FEAT-14..16, FEAT-20) all gated via Gate tickets (T-S4-08, T-S5-10, T-S6-05). |

---

## 6. Top Strengths (3)

1. **Exceptional traceability** — every ticket links back to FEAT / HR / arch / R-N references; critical-path diagram uses ticket IDs consistently; §7 HR table gives per-item fallbacks that prevent the team from freezing when a review slips.
2. **Smart red-team phasing** — splitting the Gate red-team corpus into v1 (100 prompts, Sprint 4), v2 (+200 tax/dividend, Sprint 5), and v3 (500+, Sprint 6) pulls verification earlier than Sprint 6, exactly as P-1 verification advised.
3. **Solid realism framing** — §8 self-identifies Realism as the weakest axis and names the first-time-fintech velocity risk explicitly rather than hiding it behind aggregate buffer math.

---

## 7. Top Weaknesses / Advisory Items (5)

1. **HR table renumbering vs. P-1 (HIGH)** — HR-07, HR-08, and HR-11 are redefined or repurposed in P-2 §7 relative to P-1 §11. Original HR-07 (minor-age verification), HR-08 (AML scope memo), and HR-11 (Sprint-0 exit sign-off) are either dropped or relabeled. Must be reconciled before Sprint 0 kickoff; risk is that a compliance deadline is silently missed.
2. **Ticket-count inconsistency (MEDIUM)** — §1 says 83, §8 says ~80, actual is 91. SP total claimed 420 but computes to 383. Fix the numbers to reflect reality.
3. **Missing tickets for P-1 Sprint 6 exit criteria (MEDIUM)** — FEAT-26 PIPA data export, target-allocation input flow, CSV labeling corpus ownership, and `docs/code-convention.md` authorship all lack owners.
4. **Fork coverage gaps vs. P-1 §10.4 (MEDIUM)** — §10.4(c) Gate architecture, §10.4(d) intent-classifier vs. RAG, §10.4(e) TWR-vs-MWR are not represented as forks in P-2. If these are intentional collapses, it should be documented in §2 Assumptions.
5. **Sprint 0 load balance (LOW)** — BE1 at 26 SP exceeds 25-SP soft cap; FE2 is idle. Rebalance before Sprint 0 starts. Also name the third backend engineer for the Sprint 4 three-way broker fork or drop NH to Sprint 5.

---

## 8. Calibrated pACS Delta

| Axis | Self | Calibrated | Note |
|---|---|---|---|
| Actionability | 86 | 86 | Unchanged |
| Completeness | 82 | 80 | −2 for missing FEAT-26 / target-alloc / CSV corpus tickets |
| Realism | 72 | 68 | −4 for SP miscount + unnamed third fork engineer |
| Traceability | 90 | 91 | +1 — strongest axis |
| Critical-Path Accuracy | 84 | 82 | −2 for mislabeled Mermaid node descriptions |
| **Composite** | **82.8** | **81.4** | Δ = −1.4 (rounded to 81) |

**Still above the 80 Planning threshold.**

---

## 9. Handoff Recommendation

**Proceed to I-1 with the following conditions:**

1. **BEFORE Sprint 0 kickoff** — Planning Lead reconciles the HR table (§7) with P-1 §11: restore HR-07 minor-age, HR-08 AML scope, and HR-11 Sprint-0 sign-off as distinct items; relocate the 금융소득과세, pricing, and disclaimer items to new HR-IDs.
2. **BEFORE Sprint 0 kickoff** — Fix ticket count (actual 91, not 83/~80) and SP total (actual ~383, not 420) in §1 and §8 to restore numerical integrity.
3. **Sprint 0 day 1** — Add tickets for: target-allocation CRUD (Sprint 5), PIPA data export FEAT-26 (Sprint 6), CSV corpus labeling (Sprint 2), `docs/code-convention.md` (Sprint 0). Rebalance BE1 workload down to 23 SP.
4. **Sprint 3 end** — Either name the third backend engineer for the S4 three-way fork or commit to the 2-broker MVP fallback (KIS + Kiwoom only, NH → Sprint 5 as already planned in §10.4(a) convergence).
5. **Post-Sprint 1** — Re-score Realism using actual velocity data, as §8 correctly anticipates.

**Downstream impact on I-1**: scaffolding can begin once advisories 1 and 2 above are resolved (estimated 1-day Planning Lead edit). The remaining advisories can be worked inside Sprint 0 without blocking handoff.

---

**Overall Verdict: PASS WITH ADVISORIES (81 / 100)** — Clears the 80 threshold. Five advisory items tracked for resolution before or during Sprint 0.
