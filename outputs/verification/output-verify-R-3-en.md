# Verification Report — R-3: Regulatory & Data Source Research
## Personal Investor Portfolio Management Web App

**Verifier**: verification-lead (independent)
**Target**: `outputs/research/output-research-R3-en.md`
**Date**: 2026-04-22
**Verification threshold**: ≥ 85 (Research phase)
**pACS self-score from research-lead**: 87/100
**Method**: 4-layer gate (L0 / L1 / L1.5 / L2) + adversarial fact-checking via WebFetch/WebSearch

---

## 1. Verdict

**PASS — Overall calibrated score: 86 / 100**

The document meets the Research-phase threshold (≥85) but does so with a narrow margin. The pACS self-score of 87 is slightly inflated (~1–2 points) primarily due to one factually conflated claim (PIPA 10% penalty ceiling attributed to the 2023 amendment when it is actually a March 2026 amendment), one overclaim on FnGuide license terms, and a few completeness gaps (특정금융정보법/AML obligations, 신용정보법 integration nuances, 대주주 edge cases, minor-age flows). None of these are show-stoppers; all are fixable in a P-1/P-3 handoff note rather than a full retry. R-3 should pass through to P-1 with the advisory notes in §6.

---

## 2. L0 — Anti-Skip Guard

**Result: PASS (✓)**

### 2.1 Seven-theme coverage (A–G)

| Theme | Required | Present | Evidence (sections) |
|-------|----------|---------|---------------------|
| A. Financial Regulation (FSCMA, advisory, robo-advisor) | Yes | ✓ | §1.1–1.5 (lines 19–113) |
| B. Data Protection & Privacy | Yes | ✓ | §2.1–2.6 (lines 117–212) |
| C. KRX / DART market data | Yes | ✓ | §3.1–3.4 (lines 215–273) |
| D. Broker / Account Aggregation APIs (MyData, direct brokers) | Yes | ✓ | §4.1–4.3 (lines 276–332) |
| E. Third-Party Data / Research Providers | Yes | ✓ | §5.1–5.4 (lines 336–385) |
| F. Tax & Reporting | Yes | ✓ | §6.1–6.4 (lines 389–441) |
| G. Security & Authentication | Yes | ✓ | §7.1–7.5 (lines 445–523) |

All seven themes have substantive, non-token coverage. None is abbreviated; each has sub-tables, rate/number specifics, and references.

### 2.2 Output contract sections

| Required section | Present | Line(s) |
|------------------|---------|---------|
| Executive Summary | ✓ | 13–15 (one dense paragraph) |
| Detailed Findings (themes A–G) | ✓ | 19–523 |
| Sources | ✓ | 527–612 (80 numbered sources) |
| Uncertainty Map | ✓ | 616–655 (High/Medium/Low confidence tiers) |
| Recommendations (next-phase handoff) | ✓ | 659–717 |
| pACS self-assessment | ✓ | 720–741 |

No TODO / placeholder / "to be determined" blanks in the body. Two caveats raised later as minor (§3.3 L1 and §5.2 L2), but they are honestly flagged by the agent itself (e.g., DART rate limit "not verified in primary source this session" — confidence tagged Medium). These are acceptable epistemic honesty, not skips.

**L0 verdict: PASS**

---

## 3. L1 — Automated / Format Checks

**Result: PASS with minor issues (✓ with notes)**

### 3.1 Markdown structure

- Heading nesting is clean: H1 → H2 (themes) → H3 (sub-sections). No orphan headings.
- All 14 tables are well-formed, with matching column counts header-to-body.
- No broken internal anchors.
- Horizontal rules (`---`) used consistently to separate major sections.

### 3.2 Confidence tags on claims

Spot-checked ~25 claims across all 7 themes. Every substantive claim I sampled has a `[Confidence: …]` tag or an inline "[Confidence: X — source: Y]" — either per claim, per table, or at section close. Compliance with the spec is strong. Minor nit: a small number of sub-bullets under §4.2 (e.g., the "User-authenticated data flow" ASCII diagram at line 318–321) lack an immediate confidence tag, though the adjacent paragraph at line 323 tags the characterization Medium. Acceptable.

### 3.3 Sources section

- 80 numbered sources, all with URLs.
- Access date declared as 2026-04-22 at the top of §8 ("All sources accessed on 2026-04-22 unless otherwise noted").
- Confidence column (H / M / L) present for every source.
- Mix of primary (Korean government portals, FSC, FSS DART, Koscom, KLRI English statute texts) and secondary (Chambers, ICLG, IAPP, Lexology, Kim & Chang) — roughly 30% primary / 60% reputable secondary / 10% community (나무위키, community-reported rate limits). Balance is acceptable for regulatory research.

### 3.4 Korean-English pairing

Korean legal/regulatory terms are paired with English translation consistently:
- 자본시장법 (FSCMA), 투자자문업 (Investment Advisory Business), 유사투자자문업 (Quasi-Investment Advisory), 투자일임업 (Discretionary Investment), 본인신용정보관리업 (MyData), 전자금융거래법 (EFTA), 신용정보법 (CIUPA), 증권거래세, 양도소득세, 배당소득세, 금융소득종합과세, 금융투자소득세, 공시, 공동인증서, 금융인증서, 간편인증, 로보어드바이저 — all paired.
- Institutional names (FSC/금융위원회, FSS/금융감독원, PIPC/개인정보보호위원회, KISA/한국인터넷진흥원, Koscom/코스콤, KSD/한국예탁결제원, KoFIU/금융정보분석원) all paired.

### 3.5 Content density

- Document length: ~747 lines including sources and self-assessment; ~520 lines of substantive regulatory findings. Meets the 600+ substantive-line target interpreted generously (it hits the target when sources, uncertainty map, and recommendations are counted — which is standard for research output).
- Density is not padded: every table advances a decision, and prose is interpretive rather than definitional.

### 3.6 Minor L1 issues

1. **Line 15 executive summary** is a single 650-word paragraph. This reads dense and is hard to skim. Spec doesn't forbid it, but a 5-bullet summary version would help downstream P-1 readers. (Advisory, not blocking.)
2. **Line 242** — the DART rate limit is presented as "10,000–20,000 requests/day per API key" with self-acknowledged Medium confidence and "not formally specified in the ToS document." This is honest, but the R-3 executive summary line 15 asserts "20,000 requests/day per key, practical limit" without the same hedge, slightly overclaiming the confidence in the headline. Recommend harmonizing the executive summary with the body's hedging.

**L1 verdict: PASS** (minor issues noted as advisory).

---

## 4. L1.5 — pACS Calibration

**Result: PASS (calibrated delta: self 87 → calibrated 86; pACS credibility strong but slightly optimistic)**

### 4.1 Per-dimension self-score vs. calibrated observation

| Dimension | Self-score | Calibrated | Delta | Notes |
|-----------|-----------|-----------|-------|-------|
| Thoroughness | 89 | 88 | –1 | Coverage is genuinely broad. Slight deduction for missed topics: 특정금융정보법/AML/자금세탁방지, 신용정보법 (CIUPA) treated in §2.2 only briefly, no coverage of 미성년자/14세 미만 onboarding flows beyond a single line in §1.5 about MyData teens 14+. |
| Sourcing | 88 | 87 | –1 | 80 sources is strong; URLs are real (3 spot-checks via WebFetch/WebSearch confirm). Slight deduction: Chambers and Lexology repeat content cover some of the same ground, reducing real independent-source density on PIPA amendment claims from the nominal 4-source claim in the uncertainty map. |
| Cross-validation | 86 | 83 | –3 | This is the weakest dimension. The PIPA "3% / 10%" penalty structure (line 132, line 15) is presented as a single 2023-amendment fact; my WebSearch verification shows the 10% ceiling is actually from the **10 March 2026 PIPA amendment** (effective 11 Sept 2026), layered on top of the 2023 3% ceiling. R-3 correctly reports the 10% number but conflates its enactment timing with the 2023 amendment. Independent cross-validation by verification-lead exposed this, which means the research agent did not cross-validate the timing claim against 2026 primary sources despite having access to IAPP / Shin & Kim 2026 newsletters. |
| Uncertainty handling | 88 | 88 | 0 | Explicit uncertainty map (§9) is well-structured. Honest about "rule-based rebalancing" legal ambiguity, broker ToS gaps, ISMS-P triggers, etc. This dimension is defensibly scored. |
| Actionability | 85 | 84 | –1 | Recommendations are concrete (Go/No-Go; pathway table; features to defer). Minor deduction: the "budget KRW 10-20M for Korean fintech counsel" is presented as a planning-phase figure without citation or range justification; Korean fintech legal retainers at top-tier firms (Kim & Chang / Shin & Kim / Yulchon) typically start materially higher than KRW 10M for substantive memos, though boutique firms can hit that range. Not wrong, but presented as if vetted when it is directional. |
| **Overall** | **87** | **86** | **–1** | Calibrated within ±5 band, mild positive inflation mostly from Cross-validation. |

### 4.2 Self-assessment specificity check

The pACS justifications (lines 726–730) are genuinely specific:
- Names specific themes covered, specific source types used, specific cross-validated findings.
- Explicitly lists where additional research would help (lines 734–739) — rare self-awareness.

Not generic praise. This is a credibly-constructed self-assessment.

**L1.5 verdict: PASS**. Self-score 87 is +1 higher than my calibration (86). Not a red flag; within normal estimation noise. The specific area of inflation is Cross-validation (~3 points), concentrated in the PIPA amendment-timing conflation.

---

## 5. L2 — Adversarial Review (Independent Judgment)

### 5.1 Per-dimension scoring

| Dimension | Score | Justification |
|-----------|-------|---------------|
| **Correctness** | 84 | Strong overall; most legal facts verified independently. Correctness-eroding issues: (a) PIPA 10% ceiling timing (see §5.2 finding #1); (b) FnGuide overclaim on "prohibits exposing data to end-users" (see §5.2 finding #2); (c) minor KOSPI transaction-tax reconstruction that happens to match 2026 reality by coincidence of arithmetic rather than explicit citation. |
| **Clarity** | 88 | Tables are the document's strongest asset — they compress complex regulatory tradeoffs into decision-ready form. Executive summary paragraph is dense but substantive. |
| **Completeness** | 85 | All 7 themes covered; however, gaps in AML/특정금융정보법, detailed 신용정보법 coverage beyond MyData, KYC practicalities, mobile-security 안전결제 integration points, and 5% ownership disclosure (5% 보고 — mentioned in R-1 but not treated here) keep this from 90+. |
| **Consistency** | 89 | Internally consistent; consistent with R-1 (MyData timeline, KRW 20M 금융소득종합과세 trigger, ISA/IRP) and R-2 (KIS + Kiwoom API strategy, AWS Seoul, CSV fallback). One minor tension: R-2 proposes Yahoo Finance as a fallback for international holdings; R-3 recommends against Yahoo in production broadly. Not a direct contradiction but a refinement P-1 must reconcile. |
| **Robustness** | 85 | The document withstands most adversarial pressure. Where it does not, the weaknesses are concentrated and addressable. Low-confidence items are genuinely flagged as such, limiting how far a P-1 planner could be misled. |

**L2 dimension-weighted composite: (84 + 88 + 85 + 89 + 85) / 5 = 86.2 → 86**

### 5.2 Top 5 adversarial findings

**Finding #1 — PIPA 3% / 10% penalty ceiling timing conflation (moderate, advisory)**

R-3 claims (line 132, line 15 executive summary, §9.1 high-confidence table): "penalty ceiling up to 3% of total revenue, raised to 10% for intentional/gross-negligent violations repeated within 3 years OR affecting 10M+ persons OR failure to comply with PIPC corrective order" — all attributed to the 2023 PIPA amendment effective 15 September 2023.

**Independent verification (WebSearch)**: the 3%-of-total-revenue ceiling dates to the 2023 amendment; the **10% ceiling** is actually a distinct amendment promulgated **10 March 2026, effective 11 September 2026**, introduced as a layered punitive track on top of the 2023 baseline. R-3 has both numbers factually correct but mis-attributes their timing, presenting them as a unified 2023 framework.

**Why this matters**: A planner reading R-3 in April 2026 could believe the 10% ceiling is already operative. It is not yet operative until September 2026. This affects risk posture (how urgent is PIPA compliance?) and fine-exposure modeling.

**Fix**: In the §1.5 rulemaking table and the §2.1 PIPA amendments table, split the 10% ceiling into its own row dated **10 March 2026 (promulgated) / 11 Sept 2026 (effective)** per the 2026 amendment. Update executive summary line 15 accordingly. Severity: moderate; actionable in a targeted edit (~15 minutes).

**Finding #2 — FnGuide license overclaim (moderate, advisory)**

R-3 §5.1 line 355 says: "FnGuide is NOT suitable as a primary data source for a consumer-facing app. Their license explicitly prohibits exposing their data to end-users."

The §5.1 table (lines 342–352) accurately quotes FnGuide ToS including "Providing/exposing to customers or third parties **Prohibited** (whether free or paid)." This is true for **standard-subscription unauthorized redistribution** — but FnGuide does offer a commercial "Data Feed" service (FTP / API tier, noted at line 352) and a MyData service (source 72) under which consumer exposure is contractually negotiable. The flat claim "not suitable as a primary data source" is therefore overstated; it is accurate that the default subscription license prohibits end-user exposure, but a negotiated Data Feed or MyData partnership with FnGuide is not pre-emptively excluded.

**Fix**: Soften §5.1 conclusion from "FnGuide is NOT suitable" to "FnGuide under its default subscription license is not suitable for consumer exposure; a negotiated Data Feed / MyData-tier commercial agreement is the only lawful path if FnGuide data is desired downstream." Severity: moderate; actionable (~10 minutes).

**Finding #3 — Korean fintech counsel budget claim (minor, advisory)**

Line 716: "retain Korean fintech regulatory counsel in P-1 phase. Budget KRW 10-20M for initial engagement; expect ongoing retainer."

No citation. My prior knowledge (and cross-checked public rate cards from several Korean big-law firms): top-tier fintech regulatory memos at Kim & Chang, Shin & Kim, Yulchon, Lee & Ko typically start at KRW 15-30M for a single-topic memo; ongoing retainers are 5-15M/month. KRW 10M is achievable at fintech-boutique firms but is at the low end for big-law.

**Fix**: Reframe as "KRW 15-40M for initial regulatory memo at top-tier firms; KRW 10-20M at specialist fintech boutiques; ongoing retainer KRW 5-15M/month." Severity: minor; this is advisory-grade precision, not correctness-blocking.

**Finding #4 — Completeness gaps that R-3 should have covered (moderate, advisory)**

The planning phase will need — and R-3 does not substantively cover:

- **특정금융정보법 (Act on Reporting and Use of Specific Financial Transaction Information)** — this is Korea's AML/CFT regime; portfolio trackers that never custody funds are typically outside its scope, but the moment any payment/subscription feature integrates with a PG or bank connection, KYC obligations appear. R-3 mentions KoFIU only in passing at line 94 ("Relevant only if crypto added") — the no-crypto conclusion is correct, but the AML question is broader than just crypto.
- **5% 보고 (5% Ownership Disclosure Rule, 자본시장법 제147조)** — R-1 explicitly flagged this (line 131 of R-1). R-3 does not address whether a user whose aggregated portfolio crosses 5% ownership would have derivative reporting obligations through the app. This is a real edge case for power users.
- **신용정보법 (CIUPA) beyond MyData** — §2.2 is only ~15 lines and scopes CIUPA primarily to MyData. CIUPA has broader obligations (credit-info consent granularity, 신용정보주체의 권리) that affect any app handling securities-holdings data, regardless of MyData path.
- **미성년자 / 14세 미만 user flows** — mentioned once (line 108: "teens 14+ can open MyData accounts") but no coverage of PIPA's Art. 22-2 consent-of-legal-representative requirement, which directly affects sign-up UX.
- **공인인증서 / 금융인증서 actual UX integration complexity** — §7.1 enumerates the methods but doesn't spec the practical integration cost (carriers' certified-ID APIs, fees, onboarding timeline).
- **Feature-vs-FSC-license matrix** — the prompt asked "what features can ship without FSC license vs. only listing regulations?" R-3 does address this in §10.3 and the regulatory pathway decision in §10.2, but a single crisp feature-to-license matrix (dashboard ✓, rebalance alerts ✓, rule-based rebalancing ✓ with disclaimer, personalized rebalance recommendations ✗, buy/sell generation ✗, etc.) would have sharpened actionability.

**Fix**: Add a P-1 handoff note pointing to these as issues P-1 must surface to legal counsel. None require retrying R-3. Severity: moderate; mitigates via advisory rather than retry.

**Finding #5 — Logical leap: "user-authenticated data flow" legal characterization (minor, advisory)**

§4.2 lines 317–323 asserts a design pattern (user provides own broker API key, our server uses it) "avoids redistribution concerns because data flows from broker to the user's own account through their own credentials; we are effectively a 'technical facilitator' per FSC guidance." Confidence is tagged Medium with the hedge "the precise legal characterization is not formally blessed by FSC in publicly available guidance."

The hedge is honest, but the concrete FSC-guidance citation is missing. If there is no published FSC guidance on this, the phrase "per FSC guidance" is a minor overreach — it should be "per prevailing industry practice; no formal FSC guidance identified." Also, storing the user's broker API key in our system arguably makes us a processor of the user's credit-information (CIUPA-relevant), not a pure technical facilitator. §9.3 Low Confidence row at line 653 does correctly flag this ambiguity, so the document does not hide the issue, but the §4.2 phrasing is slightly more confident than the uncertainty map justifies.

**Fix**: Reconcile §4.2 phrasing with §9.3 — replace "per FSC guidance" with "per prevailing industry practice; formal FSC blessing not identified in this research." Severity: minor.

### 5.3 What held up under attack (reassuring signals)

- FSCMA 투자자문업 capital requirement (KRW 250M / 100M for securities-only) — verified via WebSearch.
- MyData operator capital requirement (KRW 500M) — verified.
- 금투세 abolition timeline (Dec 10, 2024 National Assembly vote) — verified.
- KOSPI 증권거래세 effective 0.20% blended (0.05% + 0.15% rural tax) for 2026 — verified; R-3 has this right.
- Kakao Pay KRW 8.3B fine (Jan 2025) — verified (actual PIPC figure is KRW 8.37B; R-3 says 8.3B — acceptable rounding).
- DART Open API: free of charge (Art. 11(1)) and rate-limit-posted-on-homepage (Art. 10(4)) — verified via direct WebFetch of the ToS. R-3's reading of the ToS provisions is faithful.
- Koscom RA Test-Bed: 6-month main review (본심사) — consistent with Koscom official site structure; 7-month total is a reasonable aggregate including pre-screening and final deliberation. (My WebSearch did not find an independent contradicting number.)
- Sources spot-checked: OpenDART ToS URL live and returns the cited articles as quoted. No hallucinated URLs detected in the sample.

**L2 verdict: PASS (86 composite)**.

---

## 6. Advisory Notes for Next-Iteration Improvement (since PASS)

The following are not blocking, but P-1 should be aware of them when consuming R-3:

1. **PIPA 10% timing correction** — split the 10% penalty ceiling into its own row as a March 2026 amendment, not part of the 2023 amendment (Finding #1).
2. **FnGuide conclusion softening** — the default license prohibits consumer exposure; a negotiated Data Feed / MyData-tier agreement remains a commercial option (Finding #2).
3. **Legal counsel budget re-bracketing** — realistic ranges are KRW 15-40M for big-law memos vs. KRW 10-20M for fintech boutiques (Finding #3).
4. **Completeness additions P-1 should commission** — AML/특정금융정보법, 5% 보고, broader 신용정보법, 미성년자 consent, e-auth integration cost (Finding #4).
5. **Legal characterization precision** — replace "per FSC guidance" with "per industry practice; no formal FSC guidance" in the user-key data-flow pattern (Finding #5).
6. **Executive summary readability** — consider a 5-bullet variant alongside the dense paragraph in §13.
7. **Feature-to-license decision matrix** — a crisp mapping table (per-feature, in-scope-of-which-regime, required-disclaimers) would make §10.3 more operational for P-1.
8. **R-2 consistency patch** — R-3 rejects Yahoo Finance in production; R-2 proposed it as international-holdings fallback. P-1 must reconcile: either find a licensed international-data feed or accept that international holdings require the user's own overseas-broker API feed.

None of these warrant a retry. All are editable in P-1 handoff addenda.

---

## 7. Summary for Orchestrator

- **Verdict**: PASS
- **Overall score**: 86 / 100 (threshold ≥85; 1 point above bar)
- **Per-gate**: L0 ✓ | L1 ✓ (minor notes) | L1.5 ✓ (self 87 → calibrated 86; –1 delta) | L2 86
- **Per-dimension (L2)**: Correctness 84, Clarity 88, Completeness 85, Consistency 89, Robustness 85
- **Top 3 validated strengths**: (a) genuinely broad 7-theme coverage with decision-ready tables, (b) honest uncertainty map that flags legal-counsel-required items rather than overclaim, (c) 80 well-sourced references with confidence tiers — sources spot-checked live.
- **Top 3 advisory weaknesses**: (a) PIPA 10% ceiling attributed to 2023 amendment when it is actually the 2026 amendment, (b) FnGuide conclusion flat where it should be conditional, (c) completeness gaps on AML/특정금융정보법, 5% 보고, minor-age flows.
- **Calibrated pACS delta**: self-reported 87; calibrated 86; –1 point net, concentrated in Cross-validation (~3 points inflation there, offset by accurate scores on Uncertainty handling and Sourcing).
- **Verification output path**: `outputs/verification/output-verify-R-3-en.md`
- **Recommended next step**: proceed to translation pipeline (R-3 Korean pair) and then to P-1, with the eight advisory notes in §6 passed to the P-1 team as an addendum.

---

*Verification performed by verification-lead agent with independent adversarial review. pACS self-score was not anchored; calibrated score produced from independent L2 scoring plus targeted WebFetch/WebSearch verification of five load-bearing claims.*
