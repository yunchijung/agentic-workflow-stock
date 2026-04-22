# Workflow: Stock Analysis & Information Platform (with Portfolio Tracking)

> **Product**: Stock analysis, information, and curation platform for Korean individual investors. Portfolio tracking is a supporting capability. **Compliance layer**: Capital Markets Act ("자본시장법") **Layer 1 Information Service** (unregulated). Personalized buy/sell recommendations are STRUCTURALLY EXCLUDED via the Prescriptive-Advice Gate; all outputs are criteria-based filter results or public-data reconstructions. See ADR-056.
>
> **Scenario**: Korean retail investors need (a) deep objective stock analysis (fundamentals, valuation, peers), (b) criteria-based screening (value, defensive, turnaround, dividend aristocrats, consensus, ESG), (c) thematic curation (non-personalized lists), (d) supplementary portfolio tracking to contextualize analysis. They do NOT need — and we do NOT legally provide — personalized "buy this stock" recommendations.
>
> **Problem**: Existing Korean tools fragment information across brokerage silos (브로커 종속), Chinese-wall restricted sell-side reports, inconsistent metric definitions, and paid services (FnGuide 등) not available to retail. No single, consistent, free-or-affordable platform delivers decision-support data with clear regulatory boundaries. This platform closes that gap while staying structurally compliant with 자본시장법 and 개인정보보호법.
>
> **What we DO deliver**:
> - Objective stock screeners (value / defensive / turnaround / dividend / consensus / ESG) — criteria-defined, non-personalized, public-data-driven
> - Deep stock analysis (financials, valuation, peer comparison, charts, consensus, disclosures)
> - Thematic curation lists
> - Portfolio tracking (secondary) — user imports via CSV or user-supplied broker API keys
> - Chat interface for QUESTIONS (e.g., "What does ROE mean?", "Show me stocks with PER < 10"). NOT for personalized recommendations.
>
> **What we DO NOT deliver** (structural, Gate-enforced):
> - "You should buy Samsung Electronics" type personalized prescriptive advice
> - Automated trading or discretionary management
> - Portfolio rebalancing prescriptions tied to a specific user
> - Anything crossing into 투자자문업 / 투자일임업 / 로보어드바이저 territory

---

## PHASE 1: RESEARCH

### Step R-1: Market & User Research
- **Task**: Research existing portfolio management tools (competitors), identify gaps, define target user persona (Korean individual investor), and document key features that differentiate this product.
- **Agent**: research-lead (sub-agent — focused single-expert for deep market analysis)
- **Output**: `outputs/research/output-research-R1-en.md`
- **Verification**: L0-L2 gates, score ≥ 85
- **Translation**: @translator → `output-research-R1-ko.md`

### Step R-2: Technology Stack Research
- **Task**: Research and recommend technology stack: frontend framework (React/Next.js/Vue), backend (Node/Python/Go), database (PostgreSQL/MongoDB), real-time data APIs (Korea Exchange, Yahoo Finance, Alpha Vantage), hosting/deployment options.
- **Agent**: research-lead (sub-agent — focused tech evaluation)
- **Output**: `outputs/research/output-research-R2-en.md`
- **Verification**: L0-L2 gates, score ≥ 85
- **Translation**: @translator → `output-research-R2-ko.md`

### Step R-3: Regulatory & Data Source Research
- **Task**: Research Korean financial regulations for portfolio tools (개인정보보호법, 금융소비자보호법), available stock data APIs for KRX/KOSPI/KOSDAQ, data licensing requirements, and compliance needs.
- **Agent**: research-lead (sub-agent — regulatory deep-dive requires focused attention)
- **Output**: `outputs/research/output-research-R3-en.md`
- **Verification**: L0-L2 gates, score ≥ 85
- **Translation**: @translator → `output-research-R3-ko.md`

---

## PHASE 2: PLANNING

### Step P-1: Product Architecture & Feature Specification
- **Task**: Based on R-1/R-2/R-3, design complete product architecture: system architecture diagram, feature list with priority (MVP vs future), database schema, API design, user flow wireframes (text-based), and component hierarchy.
- **Agent**: agent-teams (workflow-architect + planning-lead — architecture benefits from collaboration)
- **Depends**: R-1, R-2, R-3
- **Output**: `outputs/planning/output-planning-P1-en.md`
- **Verification**: L0-L2 gates, score ≥ 80
- **Translation**: @translator → `output-planning-P1-ko.md`

### Step P-2: Implementation Roadmap & Sprint Plan
- **Task**: Create detailed implementation roadmap: sprint breakdown (2-week sprints), task dependencies, testing strategy, deployment plan, and acceptance criteria per feature.
- **Agent**: planning-lead (sub-agent — focused planning with clear deliverable)
- **Depends**: P-1
- **Output**: `outputs/planning/output-planning-P2-en.md`
- **Verification**: L0-L2 gates, score ≥ 80
- **Translation**: @translator → `output-planning-P2-ko.md`

### Step P-3: Risk Assessment & Mitigation Plan
- **Task**: Identify top 10 risks (technical, regulatory, market, UX), assign probability and impact scores, define mitigation strategies, and create contingency plans.
- **Agent**: planning-lead (sub-agent — focused risk analysis)
- **Depends**: P-1, R-3
- **Output**: `outputs/planning/output-planning-P3-en.md`
- **Verification**: L0-L2 gates, score ≥ 80
- **Translation**: @translator → `output-planning-P3-ko.md`

---

## PHASE 3: IMPLEMENTATION

### Step I-1: Project Scaffolding & Core Setup (TDD)
- **Task**: Set up project structure, install dependencies, configure build tools, create database schema, implement authentication system, and write core utility functions. TDD: tests first for all modules.
- **Agent**: implementation-lead (sub-agent — focused scaffolding)
- **Depends**: P-1, P-2
- **Output**: `outputs/implementation/output-impl-I1-en.md` + source code
- **Verification**: L0-L2 gates, score ≥ 90, all tests pass
- **Translation**: @translator → `output-impl-I1-ko.md`

### Step I-2: Portfolio Dashboard & Data Integration (TDD)
- **Task**: Implement main dashboard: portfolio overview, holdings list, real-time price updates, P&L calculation, sector allocation chart. Integrate with stock data API. TDD mandatory.
- **Agent**: agent-teams (implementation-lead + verification-lead — complex feature benefits from concurrent impl + review)
- **Depends**: I-1
- **Output**: `outputs/implementation/output-impl-I2-en.md` + source code
- **Verification**: L0-L2 gates, score ≥ 90, all tests pass
- **Translation**: @translator → `output-impl-I2-ko.md`

### Step I-3: Analytics & Reporting Engine (TDD)
- **Task**: Implement analytics: performance metrics (ROI, Sharpe ratio, max drawdown), comparison with benchmarks (KOSPI, S&P 500), historical performance chart, and automated daily/weekly report generation. TDD mandatory.
- **Agent**: implementation-lead (sub-agent — focused analytical module)
- **Depends**: I-2
- **Output**: `outputs/implementation/output-impl-I3-en.md` + source code
- **Verification**: L0-L2 gates, score ≥ 90, all tests pass
- **Translation**: @translator → `output-impl-I3-ko.md`

### Step I-4: Integration Testing & Deployment
- **Task**: Full integration testing, performance testing, security audit, deployment configuration, CI/CD setup, and production readiness checklist.
- **Agent**: agent-teams (implementation-lead + verification-lead — full system validation)
- **Depends**: I-1, I-2, I-3
- **Output**: `outputs/implementation/output-impl-I4-en.md`
- **Verification**: L0-L2 gates, score ≥ 90, zero regression
- **Translation**: @translator → `output-impl-I4-ko.md`

---

## Completion Criteria

- ALL 10 steps reach `fully_done` (English + Korean verified)
- ALL quality gates pass (Research ≥ 85, Planning ≥ 80, Implementation ≥ 90)
- Working web application with: portfolio dashboard, analytics, reporting
- Complete documentation in English + Korean pairs
- Deployment-ready configuration
