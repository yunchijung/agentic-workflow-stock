# P-1: Product Architecture & Feature Specification

## Personal Investor Portfolio Management Web App for Korean Individual Investors

**Step ID**: P-1 (architecture half — workflow-architect role)
**Agent**: workflow-architect (first role in P-1 team; planning-lead is downstream synthesizer)
**Date**: 2026-04-22
**Status**: Draft for planning-lead synthesis
**Language**: English (authoritative)
**Depends on**: R-1 (Market), R-2 (Tech), R-3 (Regulatory) — complete; verification report for R-3 incorporated

---

## 1. Executive Summary

This document specifies the architecture of a **brokerage-agnostic, KRX-native portfolio management web application** for Korean retail investors, deployed on AWS Seoul (ap-northeast-2). The architecture is deliberately structured as a **Schema-driven Hybrid Interface**: a thin dashboard shell composed of always-on widgets, a universal Command Palette, a Chat Drawer, and a Form Generator — all of which depend only on a **Feature Registry** that declares each feature's input schema, handler, risk level, UI hint, and advisory-risk flag. Adding a feature is a registry write; the dashboard auto-renders. The architecture's second load-bearing pillar is a **Prescriptive-Advice Gate**, a cross-cutting compliance interceptor that keeps every feature below the Korean 투자자문업 (Investment Advisory Business) ceiling by intercepting any output that could be read as personalized buy/sell/hold direction — because crossing that ceiling mandates KRW 250M paid-in capital, FSC registration, and a compliance officer, which the MVP cannot and will not fund. Critical dependencies: (a) AWS Seoul for data residency and PIPA alignment; (b) DART Open API + KRX 15-minute-delayed data + user-supplied broker API credentials as the only lawful MVP data sources (FnGuide consumer exposure, Yahoo production use, and MyData-based cross-brokerage aggregation are explicitly excluded from MVP); (c) a dual-path identity layer with Kakao/Naver OAuth as primary login and 간편인증 step-up for sensitive actions; (d) PostgreSQL + TimescaleDB + Redis with JSONB audit logs; (e) a Feature Registry that externalizes per-feature risk and advisory flags so a single interceptor pipeline enforces compliance uniformly across every surface.

---

## 2. System Architecture

### 2.1 High-Level Component Diagram

```mermaid
graph TD
    subgraph "Client (Browser)"
        SH[Shell / Dashboard]
        WS[Widget Slots<br/>always-on, read-only]
        CP[Command Palette<br/>Cmd+K universal invoker]
        CD[Chat Drawer<br/>LLM natural-language]
        FG[Form Generator<br/>schema-driven writes]
        FR_C[Feature Registry<br/>Client Provider]
        SH --> WS
        SH --> CP
        SH --> CD
        SH --> FG
        WS --> FR_C
        CP --> FR_C
        CD --> FR_C
        FG --> FR_C
    end

    subgraph "Edge & API Layer"
        CF[CloudFront CDN<br/>static + edge]
        NX[Next.js 15 App Router<br/>SSR + Server Components]
        GW[NestJS API Gateway<br/>REST + WebSocket]
        CF --> NX
        NX --> GW
    end

    subgraph "Compliance Layer (cross-cutting)"
        PAG[Prescriptive-Advice Gate<br/>output interceptor]
        PIPA[PIPA Controls<br/>consent · retention · export]
        AUD[Audit Log Service]
        AML[AML/KYC Hooks<br/>특정금융정보법]
        MIN[Minor-Age Consent<br/>PIPA Art. 22-2]
    end

    subgraph "Handler Layer (per Feature Registry)"
        H_P[Portfolio Handlers]
        H_A[Analytics Handlers]
        H_T[Tax Handlers]
        H_E[ETF Compare Handlers]
        H_X[Export/Data Portability]
    end

    subgraph "Feature Registry (SOT for features)"
        FR_S[Feature Registry Service<br/>schema-first registry]
    end

    subgraph "Data Layer"
        PG[(PostgreSQL 16<br/>relational)]
        TS[(TimescaleDB<br/>time-series hypertables)]
        RD[(Redis 7<br/>cache · session · pubsub)]
        S3[S3 ap-northeast-2<br/>CSV uploads · statements]
    end

    subgraph "Integration Layer (outbound)"
        DART[DART Open API<br/>free · disclosures]
        KRX[KRX Data<br/>delayed 15 min · EOD]
        KIS[KIS Developers API<br/>user-supplied credentials]
        KIWOOM[Kiwoom REST API<br/>user-supplied credentials]
        NH[NH QV / eBest APIs<br/>user-supplied credentials]
        CSV[CSV Importer<br/>broker-specific parsers]
    end

    GW --> PAG
    PAG --> H_P
    PAG --> H_A
    PAG --> H_T
    PAG --> H_E
    PAG --> H_X
    GW --> PIPA
    GW --> AUD
    GW --> AML
    GW --> MIN

    H_P --> FR_S
    H_A --> FR_S
    H_T --> FR_S
    H_E --> FR_S
    H_X --> FR_S

    H_P --> PG
    H_A --> TS
    H_A --> PG
    H_T --> PG
    H_E --> PG
    H_X --> S3

    H_P --> RD
    H_A --> RD
    GW --> RD

    H_P --> KIS
    H_P --> KIWOOM
    H_P --> NH
    H_P --> CSV
    H_A --> KRX
    H_A --> DART
    H_T --> DART
    H_E --> KRX

    AUD --> PG
```

### 2.2 Layer Breakdown

| Layer | Responsibility | Technology | Cites |
|-------|----------------|------------|-------|
| **Thin UI Layer** | Shell + Widget Slots + Command Palette + Chat Drawer + Form Generator. Zero per-feature UI code — all rendering driven by Feature Registry entries. | Next.js 15 (App Router, React Server Components), shadcn/ui, Tailwind, TradingView Lightweight Charts, Zustand + TanStack Query | R-2 §1.2, §6.1, §6.3 |
| **Feature Registry** | Single source of truth for what features exist. Each entry: id, name, description, input_schema (JSON Schema), handler, risk_level, ui_hint, advisory_risk, data_sources_needed, license_required. | NestJS module + JSON Schema validator (Zod runtime, JSON Schema emit) | Input 1 (CONFIRMED DIRECTION) |
| **Handler Layer** | Per-feature business logic. Every handler whose registry entry has `advisory_risk: true` MUST emit responses through Prescriptive-Advice Gate. | NestJS modules: `portfolio`, `analytics`, `tax`, `etf`, `export`, `auth`, `market-data` | R-2 §7.1 (Modular Monolith) |
| **Data Layer** | Relational (users, portfolios, holdings, transactions, consents, audit), time-series (prices, FX, snapshots), cache (quotes, sessions, rate-limit counters, pub/sub). | PostgreSQL 16 + TimescaleDB 2.26 + Redis 7 + S3 (ap-northeast-2) | R-2 §3 |
| **Compliance Layer (cross-cutting)** | Prescriptive-Advice Gate (output interceptor + handler-level flag), PIPA controls (consent ledger, retention clocks, encryption, data export), Audit Log, AML/KYC hooks, Minor-Age consent flow. | NestJS interceptors + guards + middleware; Audit schema in PG | Input 2 (Advisory Ceiling); R-3 §2.1, §2.2, §7.3, §7.4 |
| **Integration Layer** | Outbound adapters for DART, KRX, broker APIs (user-credential flow), CSV importer. Abstract provider-agnostic interface per data family. | NestJS service modules + Axios + Socket.IO client + PapaParse | R-2 §4, R-3 §3, §4 |

### 2.3 Non-Functional Requirements

| NFR | Target | Rationale |
|-----|--------|-----------|
| **Widget latency (first paint)** | < 200 ms p95 (server time) | Widgets are read-only, high-frequency — must feel "instant" per Input 1 |
| **Command Palette invocation latency** | < 500 ms p95 (open to searchable state) | Palette is universal — must not feel laggy |
| **Chat Drawer response latency** | 1–3 s p95 acceptable (LLM bounded) | Chat is long-tail / complex intent; users accept higher latency |
| **Data freshness — quotes** | 15-min delayed (MVP, free KRX tier) | R-3 §3.1 free tier; real-time (Koscom RFQ) is post-MVP budget decision |
| **Data freshness — portfolio revaluation** | ≤ 60 s after new quote tick | Redis pub/sub drives WebSocket revaluation |
| **Data freshness — disclosures** | ≤ 15 min after DART publication | DART Open API polling cadence |
| **Availability** | 99.5% MVP, 99.9% post-MVP | Fintech user trust; backup AZ in ap-northeast-2 |
| **RTO / RPO** | RTO 1 hour / RPO 5 min (MVP) | RDS backup + TimescaleDB continuous aggregates |
| **Concurrent WebSocket connections** | 10,000 MVP target | Socket.IO Redis adapter for horizontal scale |
| **API rate limits** | 60 req/min/user (read); 20 req/min/user (write); 10 req/min/user (admin-scope) | Redis counters; protects backend and upstream APIs |
| **Encryption at rest** | AES-256 (AWS KMS in ap-northeast-2) | R-3 §7.3 |
| **Encryption in transit** | TLS 1.3 everywhere | R-3 §7.3 |
| **Access log retention** | ≥ 1 year | PIPA Enforcement Decree Art. 30 (R-3 §7.4) |
| **PII access/provision log retention** | ≥ 3 years | PIPA Enforcement Decree (R-3 §7.4) |
| **Breach notification SLA** | ≤ 72 hours to PIPC and affected users | PIPA 2023 amendment (R-3 §2.1) |

### 2.4 AWS Seoul (ap-northeast-2) Deployment Topology

```mermaid
graph TB
    subgraph "Internet"
        U[Users Korea]
    end

    subgraph "AWS ap-northeast-2 — Production VPC"
        R53[Route 53]
        CFront[CloudFront + ACM TLS 1.3]
        WAF[AWS WAF]

        subgraph "Public Subnets (AZ-a / AZ-c)"
            ALB[Application Load Balancer]
        end

        subgraph "Private App Subnets (AZ-a / AZ-c)"
            ECS1[ECS Fargate Tasks<br/>Next.js SSR]
            ECS2[ECS Fargate Tasks<br/>NestJS API]
            ECS3[ECS Fargate Tasks<br/>WebSocket Gateway]
            ECS4[ECS Fargate Tasks<br/>Workers: ingestion · tax · reports]
        end

        subgraph "Private Data Subnets (AZ-a / AZ-c)"
            RDS[(RDS PostgreSQL 16<br/>TimescaleDB ext.<br/>Multi-AZ)]
            EC[(ElastiCache Redis 7<br/>cluster mode)]
        end

        S3K[S3 ap-northeast-2<br/>uploads/statements<br/>SSE-KMS]
        SM[Secrets Manager<br/>broker API keys<br/>KMS-encrypted]
        KMS[KMS key<br/>ap-northeast-2]
        CW[CloudWatch + Logs]
        SEC[Security Hub + GuardDuty]
    end

    U --> R53
    R53 --> CFront
    CFront --> WAF
    WAF --> ALB
    ALB --> ECS1
    ALB --> ECS2
    ALB --> ECS3
    ECS1 --> ECS2
    ECS2 --> RDS
    ECS2 --> EC
    ECS3 --> EC
    ECS4 --> RDS
    ECS2 --> S3K
    ECS2 --> SM
    SM --> KMS
    RDS --> KMS
    S3K --> KMS
    EC --> KMS
    ECS1 -.-> CW
    ECS2 -.-> CW
    ECS3 -.-> CW
    ECS4 -.-> CW
    CW --> SEC
```

**Data-residency commitments** (R-3 §2.5):

- All PII (user profile, holdings, consents) stays in ap-northeast-2.
- Backups stay in ap-northeast-2 (cross-AZ, not cross-region) unless user-consented DR is explicitly added later.
- Third-party SaaS with potential cross-border data flow (Datadog, Sentry US, Segment, etc.) is **forbidden** in MVP. Error tracking: self-hosted Sentry or GlitchTip in ap-northeast-2.
- No CloudFront edge caching of PII responses; static assets only.
- Outbound calls to DART/KRX/broker APIs transmit tickers and user-scoped credentials, not broad PII — this is acceptable per R-3 §2.5.

---

## 3. Feature Registry Schema (Core of the Hybrid Architecture)

### 3.1 Rationale

The Feature Registry is the single source that determines (a) what features exist, (b) how each feature is rendered in the UI (widget / palette / form / chat), (c) what input each feature requires, (d) what risk class it belongs to, and (e) whether its output must pass through the Prescriptive-Advice Gate. **Adding a new feature = one registry write + one handler implementation. Dashboard needs no change.** Every cross-cutting concern (advisory gate, audit, rate limits, permissions, minor-age gate) reads from registry metadata and applies uniformly.

### 3.2 JSON Schema of a Registry Entry

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://portfolio.local/schemas/feature-registry-entry.v1.json",
  "title": "FeatureRegistryEntry",
  "type": "object",
  "required": [
    "id", "name", "description", "category", "handler",
    "input_schema", "risk_level", "ui_hint", "advisory_risk",
    "license_required", "data_sources_needed", "version", "status"
  ],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9]+(\\.[a-z0-9_-]+)+$",
      "description": "Stable feature identifier, e.g. 'portfolio.view_allocation'."
    },
    "name": { "type": "string", "minLength": 1, "maxLength": 80 },
    "description": { "type": "string", "minLength": 1, "maxLength": 400 },
    "category": {
      "type": "string",
      "enum": [
        "portfolio", "analytics", "tax", "etf", "disclosure",
        "account", "export", "education", "admin"
      ]
    },
    "handler": {
      "type": "object",
      "required": ["module", "endpoint", "method"],
      "properties": {
        "module": { "type": "string" },
        "endpoint": { "type": "string", "pattern": "^/api/v1/" },
        "method": { "type": "string", "enum": ["GET", "POST", "PUT", "PATCH", "DELETE"] }
      }
    },
    "input_schema": {
      "type": "object",
      "description": "JSON Schema describing required input arguments. Form Generator consumes this directly."
    },
    "output_contract": {
      "type": "object",
      "properties": {
        "envelope": {
          "type": "string",
          "enum": ["standard"],
          "description": "All handlers emit { data, advisory_notice, confidence, sources, audit_id }."
        }
      }
    },
    "risk_level": {
      "type": "string",
      "enum": ["low", "mid", "high"],
      "description": "low = pure read, safe. mid = structured write with business impact. high = material financial / regulatory impact; form-only."
    },
    "ui_hint": {
      "type": "string",
      "enum": ["widget", "palette", "form", "chat", "palette+form", "widget+palette"],
      "description": "Primary rendering surface(s)."
    },
    "advisory_risk": {
      "type": "boolean",
      "description": "If true, output MUST pass through Prescriptive-Advice Gate."
    },
    "license_required": {
      "type": "string",
      "enum": ["none", "mydata", "advisory_fscma", "robo_advisor_testbed", "pseudo_advisory"],
      "description": "Which Korean financial license would be triggered if this feature crosses its ceiling. 'none' = safe for MVP."
    },
    "data_sources_needed": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": ["dart", "krx_delayed", "krx_realtime", "kis_user", "kiwoom_user", "nh_user", "ebest_user", "csv_upload", "internal"]
      }
    },
    "consent_required": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": ["personal_info", "credit_info", "cross_border_transfer", "marketing", "minor_guardian"]
      },
      "description": "PIPA/CIUPA consent surfaces that must be satisfied before invocation."
    },
    "chat_access": {
      "type": "boolean",
      "description": "Derived from risk_level. Override allowed but must be justified in code review."
    },
    "rate_limit": {
      "type": "object",
      "properties": {
        "per_user_per_minute": { "type": "integer", "minimum": 1 },
        "per_user_per_day": { "type": "integer", "minimum": 1 }
      }
    },
    "version": { "type": "string", "pattern": "^\\d+\\.\\d+\\.\\d+$" },
    "status": {
      "type": "string",
      "enum": ["active", "deprecated", "feature_flagged_off", "internal_only"]
    },
    "kill_switch": {
      "type": "boolean",
      "default": false,
      "description": "If true, feature is disabled globally (regulatory kill-switch)."
    }
  }
}
```

### 3.3 ui_hint Decision Rules

| ui_hint value | Use when… | Why |
|---------------|-----------|-----|
| `widget` | High-frequency, always-visible, read-only truth (portfolio value, P&L, allocation pie). | Instant feedback, no interaction cost. |
| `palette` | Discoverable action — user types or browses to invoke. | Universal surface, no dashboard pollution. |
| `form` | Structured write with validation (add transaction, set target allocation, upload CSV). | Schema-driven rendering enforces correctness; required for high-risk writes. |
| `chat` | Long-tail question, ambiguous intent, exploration. | Flexible but slower + gated by risk_level. |
| `palette+form` | Invoked from palette but requires structured input (most CRUD). | Discoverable + safe input. |
| `widget+palette` | Visible by default and also invocable from palette (quick refresh, toggle view). | Convenience without duplicate code. |

### 3.4 risk_level Gates

| risk_level | Allowed ui_hint | Chat invocation | Form required | Audit log | Examples |
|------------|-----------------|-----------------|---------------|-----------|----------|
| **low** | widget, palette, chat, palette+form, widget+palette | Yes | No | Light (read event) | View allocation, view P&L, view quote |
| **mid** | palette, palette+form, form, chat (with confirmation step) | Yes, but LLM must hand off to form for writes | Yes for writes | Full | Add transaction, change target allocation, rebalance "drift" view |
| **high** | form only (palette can surface it, must render form) | **No chat invocation** | Mandatory | Full + step-up auth + 간편인증 | Link broker API key, delete account, export all data, modify tax year assumptions |

**Rule**: `chat_access` is auto-set by risk_level: `low → true, mid → true, high → false`. Overrides require code-review sign-off.

### 3.5 advisory_risk Flag Wiring (Prescriptive-Advice Gate)

When `advisory_risk: true`, **every** response envelope from the handler MUST pass through the Prescriptive-Advice Gate (§7.1). The gate:

1. Intercepts the response at the NestJS interceptor layer before serialization.
2. Applies rule-based regex classifier (blocks phrases like "sell <ticker>", "recommend buying", "I suggest you ...", "rebalance: <ticker list>", etc.).
3. For chat/LLM outputs, additionally runs an LLM-based classifier fallback (cheap small model) that returns `{prescriptive: true|false, confidence, reason}`. If prescriptive, the response is rewritten as "information" framing before emission.
4. Appends standard disclaimer: "This is information, not investment advice. Investment decisions are your responsibility." (Korean + English paired).
5. Writes audit record: `feature_id`, `user_id`, `raw_output_hash`, `gate_decision`, `redactions`, `timestamp`.

If gate blocks output entirely (escalation), response body is replaced with structured refusal: `{data: null, advisory_notice: "This would cross the personalized-advice boundary. Information is available in <alternative feature>.", confidence: null}`.

### 3.6 Example Registry Entries

Ten illustrative entries spanning the feature taxonomy:

```jsonc
// Example 1: Always-on widget, read-only, low risk, no advisory concern
{
  "id": "portfolio.overview_widget",
  "name": "Portfolio Overview",
  "description": "Total value, day P&L, total return in KRW.",
  "category": "portfolio",
  "handler": { "module": "portfolio", "endpoint": "/api/v1/portfolio/overview", "method": "GET" },
  "input_schema": { "type": "object", "properties": { "portfolio_id": { "type": "string" } } },
  "risk_level": "low",
  "ui_hint": "widget",
  "advisory_risk": false,
  "license_required": "none",
  "data_sources_needed": ["krx_delayed", "internal"],
  "consent_required": ["personal_info"],
  "chat_access": true,
  "rate_limit": { "per_user_per_minute": 60, "per_user_per_day": 10000 },
  "version": "1.0.0",
  "status": "active"
}

// Example 2: Palette + form, mid risk, structured write
{
  "id": "portfolio.add_transaction",
  "name": "Add Transaction",
  "description": "Log a buy/sell/dividend transaction manually.",
  "category": "portfolio",
  "handler": { "module": "portfolio", "endpoint": "/api/v1/portfolio/transactions", "method": "POST" },
  "input_schema": {
    "type": "object",
    "required": ["ticker", "exchange", "type", "quantity", "price_krw", "executed_at"],
    "properties": {
      "ticker": { "type": "string" },
      "exchange": { "type": "string", "enum": ["KRX", "NYSE", "NASDAQ"] },
      "type": { "type": "string", "enum": ["buy", "sell", "dividend", "split", "rights"] },
      "quantity": { "type": "number", "minimum": 0 },
      "price_krw": { "type": "number", "minimum": 0 },
      "fx_rate": { "type": "number", "minimum": 0 },
      "fee_krw": { "type": "number", "minimum": 0 },
      "executed_at": { "type": "string", "format": "date-time" }
    }
  },
  "risk_level": "mid",
  "ui_hint": "palette+form",
  "advisory_risk": false,
  "license_required": "none",
  "data_sources_needed": ["internal"],
  "consent_required": ["personal_info"],
  "chat_access": true,
  "rate_limit": { "per_user_per_minute": 20, "per_user_per_day": 500 },
  "version": "1.0.0",
  "status": "active"
}

// Example 3: High-risk structured write; form-only; no chat
{
  "id": "account.link_broker_api",
  "name": "Link Broker API Credentials",
  "description": "Store a user-supplied KIS/Kiwoom/NH API key (encrypted).",
  "category": "account",
  "handler": { "module": "auth", "endpoint": "/api/v1/accounts/broker-credentials", "method": "POST" },
  "input_schema": {
    "type": "object",
    "required": ["broker", "app_key", "app_secret"],
    "properties": {
      "broker": { "type": "string", "enum": ["kis", "kiwoom", "nh_qv", "ebest"] },
      "app_key": { "type": "string", "minLength": 1 },
      "app_secret": { "type": "string", "minLength": 1 },
      "account_alias": { "type": "string" }
    }
  },
  "risk_level": "high",
  "ui_hint": "form",
  "advisory_risk": false,
  "license_required": "none",
  "data_sources_needed": ["internal"],
  "consent_required": ["personal_info", "credit_info"],
  "chat_access": false,
  "rate_limit": { "per_user_per_minute": 3, "per_user_per_day": 10 },
  "version": "1.0.0",
  "status": "active"
}

// Example 4: Analytics with advisory_risk = true (concentration analysis)
{
  "id": "analytics.concentration_check",
  "name": "Concentration Analysis",
  "description": "Shows sector / single-name / geographic concentration with generic heuristics.",
  "category": "analytics",
  "handler": { "module": "analytics", "endpoint": "/api/v1/analytics/concentration", "method": "GET" },
  "input_schema": { "type": "object", "properties": { "portfolio_id": { "type": "string" } } },
  "risk_level": "low",
  "ui_hint": "widget+palette",
  "advisory_risk": true,
  "license_required": "none",
  "data_sources_needed": ["krx_delayed", "internal"],
  "consent_required": ["personal_info"],
  "chat_access": true,
  "rate_limit": { "per_user_per_minute": 30, "per_user_per_day": 2000 },
  "version": "1.0.0",
  "status": "active"
}

// Example 5: Tax estimator — information only; advisory_risk flagged because tax-motivated trade wording must be gated
{
  "id": "tax.overseas_cap_gain_estimator",
  "name": "Overseas Capital Gains Estimator",
  "description": "Estimates 22% overseas stock capital gains tax for the current year with KRW 2.5M deduction.",
  "category": "tax",
  "handler": { "module": "tax", "endpoint": "/api/v1/tax/overseas-cap-gain", "method": "POST" },
  "input_schema": {
    "type": "object",
    "required": ["tax_year"],
    "properties": {
      "tax_year": { "type": "integer", "minimum": 2020, "maximum": 2030 },
      "include_unrealized_scenarios": { "type": "boolean", "default": false }
    }
  },
  "risk_level": "mid",
  "ui_hint": "palette+form",
  "advisory_risk": true,
  "license_required": "none",
  "data_sources_needed": ["internal"],
  "consent_required": ["personal_info", "credit_info"],
  "chat_access": true,
  "rate_limit": { "per_user_per_minute": 10, "per_user_per_day": 200 },
  "version": "1.0.0",
  "status": "active"
}

// Example 6: ETF comparison — low risk, palette-driven
{
  "id": "etf.compare",
  "name": "Korean ETF Comparison",
  "description": "Compare KODEX/TIGER/KBSTAR ETFs tracking the same index on expense ratio, tracking error, AUM.",
  "category": "etf",
  "handler": { "module": "etf", "endpoint": "/api/v1/etf/compare", "method": "POST" },
  "input_schema": {
    "type": "object",
    "required": ["tickers"],
    "properties": {
      "tickers": { "type": "array", "items": { "type": "string" }, "minItems": 2, "maxItems": 6 }
    }
  },
  "risk_level": "low",
  "ui_hint": "palette+form",
  "advisory_risk": false,
  "license_required": "none",
  "data_sources_needed": ["krx_delayed", "dart"],
  "consent_required": ["personal_info"],
  "chat_access": true,
  "rate_limit": { "per_user_per_minute": 30, "per_user_per_day": 500 },
  "version": "1.0.0",
  "status": "active"
}

// Example 7: DART disclosure feed (low risk, widget + palette)
{
  "id": "disclosure.latest_for_holdings",
  "name": "Latest Disclosures for My Holdings",
  "description": "Stream of DART disclosures filtered by the user's current holdings.",
  "category": "disclosure",
  "handler": { "module": "market-data", "endpoint": "/api/v1/disclosures/for-portfolio", "method": "GET" },
  "input_schema": { "type": "object", "properties": { "portfolio_id": { "type": "string" }, "since": { "type": "string", "format": "date-time" } } },
  "risk_level": "low",
  "ui_hint": "widget+palette",
  "advisory_risk": false,
  "license_required": "none",
  "data_sources_needed": ["dart", "internal"],
  "consent_required": ["personal_info"],
  "chat_access": true,
  "rate_limit": { "per_user_per_minute": 30, "per_user_per_day": 5000 },
  "version": "1.0.0",
  "status": "active"
}

// Example 8: CSV import (high risk because trust boundary)
{
  "id": "portfolio.csv_import",
  "name": "CSV Statement Import",
  "description": "Import a transaction CSV exported from a Korean brokerage.",
  "category": "portfolio",
  "handler": { "module": "portfolio", "endpoint": "/api/v1/portfolio/csv-import", "method": "POST" },
  "input_schema": {
    "type": "object",
    "required": ["broker", "file_ref"],
    "properties": {
      "broker": { "type": "string", "enum": ["kiwoom", "samsung", "nh", "mirae", "kb", "generic"] },
      "file_ref": { "type": "string", "description": "S3 key of uploaded file" },
      "mapping_overrides": { "type": "object" }
    }
  },
  "risk_level": "high",
  "ui_hint": "form",
  "advisory_risk": false,
  "license_required": "none",
  "data_sources_needed": ["csv_upload", "internal"],
  "consent_required": ["personal_info", "credit_info"],
  "chat_access": false,
  "rate_limit": { "per_user_per_minute": 3, "per_user_per_day": 30 },
  "version": "1.0.0",
  "status": "active"
}

// Example 9: Data export (PIPA data-portability right)
{
  "id": "export.data_portability",
  "name": "Export All My Data",
  "description": "Machine-readable export of user data per PIPA right to data portability.",
  "category": "export",
  "handler": { "module": "export", "endpoint": "/api/v1/export/me", "method": "POST" },
  "input_schema": {
    "type": "object",
    "properties": {
      "format": { "type": "string", "enum": ["json", "csv"], "default": "json" }
    }
  },
  "risk_level": "high",
  "ui_hint": "form",
  "advisory_risk": false,
  "license_required": "none",
  "data_sources_needed": ["internal"],
  "consent_required": ["personal_info"],
  "chat_access": false,
  "rate_limit": { "per_user_per_minute": 1, "per_user_per_day": 5 },
  "version": "1.0.0",
  "status": "active"
}

// Example 10: Chat-only educational Q&A
{
  "id": "education.kr_tax_qa",
  "name": "Korean Tax Q&A",
  "description": "Educational Q&A about Korean investor tax concepts (non-personalized).",
  "category": "education",
  "handler": { "module": "education", "endpoint": "/api/v1/education/tax-qa", "method": "POST" },
  "input_schema": {
    "type": "object",
    "required": ["question"],
    "properties": { "question": { "type": "string", "minLength": 3, "maxLength": 1000 } }
  },
  "risk_level": "low",
  "ui_hint": "chat",
  "advisory_risk": true,
  "license_required": "none",
  "data_sources_needed": ["internal"],
  "consent_required": ["personal_info"],
  "chat_access": true,
  "rate_limit": { "per_user_per_minute": 10, "per_user_per_day": 200 },
  "version": "1.0.0",
  "status": "active"
}
```

---

## 4. Feature List with MVP vs Post-MVP Priority

### 4.1 Full Feature Universe (Derived from R-1 + baseline portfolio features)

| # | Feature | MVP? | ui_hint | risk_level | advisory_risk | Data Sources | License Required |
|---|---------|------|---------|------------|---------------|--------------|-------------------|
| 1 | Portfolio Overview Widget (total value, P&L, allocation) | MVP | widget | low | false | krx_delayed, internal | none |
| 2 | Holdings List with quote | MVP | widget+palette | low | false | krx_delayed, internal | none |
| 3 | Add Transaction (manual) | MVP | palette+form | mid | false | internal | none |
| 4 | Edit/Delete Transaction | MVP | palette+form | mid | false | internal | none |
| 5 | CSV Statement Import (top 5 brokers + generic) | MVP | form | high | false | csv_upload | none |
| 6 | Link Broker API Credentials (user-supplied) | MVP | form | high | false | internal (+kis/kiwoom/nh at sync) | none |
| 7 | Sync from Broker API (on-demand) | MVP | palette+form | mid | false | kis_user / kiwoom_user / nh_user | none |
| 8 | True Performance Attribution (KRW, FX-aware) | MVP | widget+palette | low | false | krx_delayed, internal | none |
| 9 | Sector/Industry Allocation (KRX WICS/GICS) | MVP | widget+palette | low | false | krx_delayed, internal | none |
| 10 | Concentration Analysis (informational) | MVP | widget+palette | low | true | krx_delayed, internal | none |
| 11 | Risk Metrics: volatility, Sharpe, max drawdown | MVP | palette+form | low | true | krx_delayed, internal | none |
| 12 | Korean Dividend Calendar + ex-date alerts (Korea-specific pre-announcement quirk) | MVP | widget+palette | low | false | dart, krx_delayed, internal | none |
| 13 | DART Disclosure Feed for my holdings | MVP | widget+palette | low | false | dart, internal | none |
| 14 | Securities Transaction Tax (증권거래세) estimator | MVP | palette+form | mid | true | internal | none |
| 15 | Dividend Income Tax tracker + 금융소득종합과세 KRW 20M threshold alert | MVP | widget+palette | mid | true | internal | none |
| 16 | Overseas Stock Capital Gains (22%) estimator with KRW 2.5M deduction | MVP | palette+form | mid | true | internal | none |
| 17 | ISA/IRP tax benefit calculator | MVP | palette+form | mid | true | internal | none |
| 18 | Korean ETF comparison (KODEX/TIGER/KBSTAR etc.) | MVP | palette+form | low | false | krx_delayed, dart | none |
| 19 | Benchmark comparison (KOSPI, S&P 500 in KRW) | MVP | widget+palette | low | false | krx_delayed, internal | none |
| 20 | Target Allocation + drift view (user-declared targets, purely informational) | MVP | palette+form | mid | true | internal | none |
| 21 | Educational Q&A Chat (non-personalized) | MVP | chat | low | true | internal | none |
| 22 | Command Palette (universal) | MVP | (chrome) | n/a | n/a | internal | none |
| 23 | Chat Drawer (universal) | MVP | (chrome) | n/a | n/a | internal | none |
| 24 | PIPA Consent Center | MVP | form | high | false | internal | none |
| 25 | PIPA Data Export (right to portability) | MVP | form | high | false | internal | none |
| 26 | PIPA Data Deletion / Account Closure | MVP | form | high | false | internal | none |
| 27 | Kakao/Naver OAuth login | MVP | (auth flow) | high | false | internal | none |
| 28 | 간편인증 step-up for sensitive actions | MVP | (auth flow) | high | false | internal | none |
| 29 | Audit Log Viewer (user-scoped) | MVP | palette+form | low | false | internal | none |
| 30 | Portfolio Snapshot history + time-travel | MVP | widget+palette | low | false | internal | none |
| 31 | Notification Center (dividend, ex-date, tax deadline) | MVP | widget+palette | low | false | internal, dart | none |
| 32 | 5% 보고 (대량보유 공시) awareness surface for holdings crossing threshold | MVP | widget+palette | low | true | dart, internal | none |
| 33 | Per-feature kill-switch admin (regulatory emergency) | MVP | form | high | false | internal | none |
| 34 | Minor-Age (under 14) consent flow with legal representative | MVP | form | high | false | internal | none |
| **— post-MVP below —** | | | | | | | |
| 35 | Real-time (non-delayed) KRX data | Post-MVP | widget | low | false | krx_realtime | Koscom commercial license |
| 36 | MyData cross-brokerage aggregation | Post-MVP | form | high | false | mydata api | mydata |
| 37 | Personalized rebalancing prescriptions (actionable) | Post-MVP | form | high | **true** | varies | advisory_fscma |
| 38 | Automated tax-loss harvesting prescriptions | Post-MVP | form | high | **true** | internal | advisory_fscma |
| 39 | Robo-advisor managed portfolio | Post-MVP | form | high | **true** | varies | robo_advisor_testbed |
| 40 | Community / social portfolio sharing | Post-MVP | palette+form | mid | true (if unmoderated) | internal | pseudo_advisory (if allowed user content crosses line) |
| 41 | FnGuide Data Feed integration (fundamentals) | Post-MVP (conditional) | widget+palette | low | false | fnguide data feed | Commercial license (not consumer default) |
| 42 | Institutional research report ingestion | Post-MVP | palette+form | low | false | paid vendor | Commercial license |
| 43 | Crypto holdings (post-2027 tax clarity) | Post-MVP | palette+form | mid | false | varies | AML heightened |
| 44 | English UI / expat support | Post-MVP | (i18n) | n/a | n/a | internal | GDPR scope consideration |
| 45 | Mobile native apps (iOS/Android) | Post-MVP | (platform) | n/a | n/a | internal | none |

### 4.2 Classification Principles

- **MVP keeps every feature at `license_required: none`** by staying within "information + analytics + education" scope (R-3 §10.1).
- **Post-MVP features that cross ceilings** are explicitly tagged with the exact license triggered (R-3 §10.2 pathway).
- **advisory_risk: true** appears whenever output could be mis-read as personalized recommendation (concentration, tax, rebalance drift). Gate enforces framing.

---

## 5. Database Schema

### 5.1 ERD (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ CONSENTS : grants
    USERS ||--o{ PORTFOLIOS : owns
    USERS ||--o{ BROKER_CREDENTIALS : links
    USERS ||--o{ CSV_IMPORTS : uploads
    USERS ||--o{ AUDIT_LOG : produces
    USERS ||--o{ MINOR_CONSENTS : "may require"
    PORTFOLIOS ||--o{ HOLDINGS : contains
    PORTFOLIOS ||--o{ TRANSACTIONS : records
    PORTFOLIOS ||--o{ PORTFOLIO_SNAPSHOTS : snapshots
    PORTFOLIOS ||--o{ TARGET_ALLOCATIONS : has
    HOLDINGS ||--o{ TRANSACTIONS : "built from"
    FEATURE_REGISTRY ||--o{ AUDIT_LOG : "referenced by"
    STOCK_PRICES }o--|| TICKERS : for
    FX_RATES }o--|| CURRENCY_PAIRS : for
    CORPORATE_ACTIONS }o--|| TICKERS : affects

    USERS {
        uuid id PK
        string email UK
        string name
        string phone_mask
        string oauth_provider
        string oauth_subject
        string locale
        int birth_year
        boolean is_minor
        timestamp created_at
        timestamp last_login_at
        timestamp deleted_at
        jsonb metadata
    }
    CONSENTS {
        uuid id PK
        uuid user_id FK
        string consent_type
        string purpose
        string data_types
        boolean granted
        timestamp granted_at
        timestamp revoked_at
        string version
        jsonb payload
    }
    MINOR_CONSENTS {
        uuid id PK
        uuid user_id FK
        string guardian_name
        string guardian_identifier_hash
        string relationship
        timestamp verified_at
        string verification_method
    }
    PORTFOLIOS {
        uuid id PK
        uuid user_id FK
        string name
        string base_currency
        timestamp created_at
        timestamp updated_at
    }
    BROKER_CREDENTIALS {
        uuid id PK
        uuid user_id FK
        string broker
        string app_key_enc
        string app_secret_enc
        string kms_key_id
        string account_alias
        timestamp created_at
        timestamp last_rotated_at
        timestamp revoked_at
    }
    HOLDINGS {
        uuid id PK
        uuid portfolio_id FK
        string ticker
        string exchange
        numeric quantity
        numeric avg_cost_krw
        numeric avg_cost_fx_rate
        timestamp updated_at
    }
    TRANSACTIONS {
        uuid id PK
        uuid holding_id FK
        uuid portfolio_id FK
        string type
        numeric quantity
        numeric price
        string price_currency
        numeric fx_rate
        numeric fee_krw
        numeric tax_krw
        timestamp executed_at
        string source
        jsonb raw
    }
    CSV_IMPORTS {
        uuid id PK
        uuid user_id FK
        string broker
        string s3_key
        string status
        int rows_total
        int rows_imported
        timestamp uploaded_at
        timestamp processed_at
        jsonb errors
    }
    PORTFOLIO_SNAPSHOTS {
        uuid id PK
        uuid portfolio_id FK
        timestamp as_of
        numeric total_value_krw
        numeric cash_krw
        jsonb allocation
        numeric day_pnl_krw
        numeric total_pnl_krw
    }
    TARGET_ALLOCATIONS {
        uuid id PK
        uuid portfolio_id FK
        string bucket
        numeric target_pct
        timestamp updated_at
    }
    FEATURE_REGISTRY {
        string id PK
        string version
        string name
        string description
        string category
        string risk_level
        string ui_hint
        boolean advisory_risk
        string license_required
        jsonb input_schema
        jsonb handler
        string status
        boolean kill_switch
        timestamp created_at
        timestamp updated_at
    }
    AUDIT_LOG {
        uuid id PK
        uuid user_id FK
        string feature_id FK
        string action
        string ip_mask
        string user_agent
        jsonb request
        jsonb response_meta
        jsonb gate_decision
        timestamp occurred_at
    }
    STOCK_PRICES {
        timestamp time
        string ticker
        string exchange
        numeric open
        numeric high
        numeric low
        numeric close
        numeric volume
        string source
    }
    FX_RATES {
        timestamp time
        string base
        string quote
        numeric rate
    }
    CORPORATE_ACTIONS {
        uuid id PK
        string ticker
        string exchange
        string type
        date ex_date
        date record_date
        date payment_date
        numeric amount
        string currency
        jsonb raw
    }
    TICKERS {
        string ticker PK
        string exchange PK
        string name_ko
        string name_en
        string wics_sector
        string gics_sector
        string currency
        string isin
        string kind
    }
    CURRENCY_PAIRS {
        string base PK
        string quote PK
        string source
    }
```

### 5.2 Core Tables — Detailed Notes

| Table | Purpose | PostgreSQL Notes |
|-------|---------|------------------|
| `users` | Identity. `birth_year` / `is_minor` power PIPA Art. 22-2 guard. | Soft-delete via `deleted_at` (PIPA retention clock starts). |
| `consents` | Granular consent ledger: type × purpose × data classes. Never mutate — append only with `revoked_at`. | JSONB `payload` stores version of privacy-policy and UI-rendered copy for legal auditability. Index on (user_id, consent_type, granted). |
| `minor_consents` | Legal representative consent for under-14 users per PIPA Art. 22-2. | Store guardian identifier as salted hash, not plaintext. |
| `portfolios` | Portfolio groupings. Base currency always KRW for MVP. | |
| `holdings` | Current positions per portfolio. | UNIQUE (portfolio_id, ticker, exchange). |
| `transactions` | Immutable log. | **PARTITION BY RANGE (executed_at) monthly**; hot partitions on SSD, cold on cheaper storage post-1y. |
| `broker_credentials` | **Encrypted-at-app layer** with envelope encryption (KMS CMK per user optional; per-tenant CMK MVP). | `app_key_enc`, `app_secret_enc` — never log raw; access only via handler with step-up auth. |
| `csv_imports` | Track upload + parse status. | S3 key points to SSE-KMS object in ap-northeast-2. TTL-delete raw file after successful import. |
| `portfolio_snapshots` | Daily snapshot for time-travel + regulators. | TimescaleDB hypertable; weekly chunks. |
| `target_allocations` | User-declared targets for drift UI. | Informational only — not a prescription. |
| `feature_registry` | Source of truth for feature list. Also `kill_switch` for regulatory emergencies. | JSONB `input_schema` validated at write. Index on `status`, `category`. |
| `audit_log` | Immutable. WORM via triggers that reject UPDATE/DELETE. | **PARTITION BY RANGE (occurred_at) monthly**; retention policy: access logs 1y, PII access/provision logs 3y (R-3 §7.4). |
| `stock_prices` | OHLCV. | TimescaleDB hypertable (daily chunks). Compression after 7 days. |
| `fx_rates` | KRW/USD, KRW/JPY, etc. | Hypertable (daily chunks). |
| `corporate_actions` | Dividends, splits, rights. Korean ex-date pre-announcement quirk handled here. | |
| `tickers` | Master list with Korean (WICS) and global (GICS) sector classification. | |

### 5.3 JSONB Usage

JSONB is used intentionally where flexibility beats rigid columns:
- `consents.payload` — versioned privacy policy text + UI copy for legal auditability.
- `feature_registry.input_schema` — the JSON Schema itself.
- `audit_log.request` / `response_meta` / `gate_decision` — rich debugging context with PII redaction applied pre-write.
- `portfolio_snapshots.allocation` — dynamic bucket structure.
- `transactions.raw` — original CSV row / API response for lineage.
- `csv_imports.errors` — per-row parse failures.

### 5.4 Redis Key Patterns

| Purpose | Key pattern | TTL | Notes |
|---------|-------------|-----|-------|
| Session | `sess:{sid}` | 30 min sliding | NextAuth.js session |
| Rate limit — per user per minute | `rl:{userId}:{featureId}:min:{bucket}` | 60 s | Token-bucket or sliding-window |
| Rate limit — per user per day | `rl:{userId}:{featureId}:day:{yyyy-mm-dd}` | 24 h | |
| Quote cache | `px:{exchange}:{ticker}` | 5 s (market hours) / 60 s (after-hours) | Populated by ingestion worker |
| FX cache | `fx:{base}:{quote}` | 30 s trading / 5 min after | |
| Portfolio overview cache | `po:{portfolioId}:overview` | Invalidate on transaction / significant price move | |
| WebSocket subscription room | `ws:{ticker}` | — | Socket.IO Redis adapter |
| Pub/sub price updates | channel `quotes:{exchange}:{ticker}` | — | |
| Feature kill-switch flag | `ks:{featureId}` | — | Fast short-circuit read at interceptor |
| CSRF token | `csrf:{sid}` | 30 min | |
| Step-up auth challenge | `stepup:{userId}:{nonce}` | 2 min | |

---

## 6. API Design

### 6.1 Style

- **Resource-oriented REST** under `/api/v1/...` with JSON Schema validation at the edge.
- **WebSocket gateway** at `/ws` for quotes, portfolio revaluation, notifications.
- **Server-Sent Events** fallback via `/sse/...` for one-way streams (notifications) where WebSocket is blocked.

### 6.2 Standard Response Envelope

All responses share a standard shape so the Prescriptive-Advice Gate, UI renderer, and audit log can operate uniformly:

```typescript
interface ApiEnvelope<T> {
  data: T | null;
  advisory_notice: string | null;  // disclaimer from gate (KR+EN)
  confidence: number | null;        // 0..1 for analytic outputs
  sources: Array<{ id: string; label: string; as_of: string }> | null;
  audit_id: string;                 // ULID of audit record
  gate: {
    triggered: boolean;
    decision: "allow" | "rewrite" | "refuse";
    reasons?: string[];
  };
  errors?: Array<{ code: string; message: string; field?: string }>;
}
```

### 6.3 Resource-Oriented Endpoint Map (partial, MVP)

| Endpoint | Method | Feature ID | Auth | Rate Limit |
|----------|--------|------------|------|------------|
| `/api/v1/auth/oauth/kakao` | GET/POST | (auth) | Public | 30/min/IP |
| `/api/v1/auth/oauth/naver` | GET/POST | (auth) | Public | 30/min/IP |
| `/api/v1/auth/stepup` | POST | (auth) | Session | 5/min/user |
| `/api/v1/users/me` | GET | account.profile | Session | 60/min/user |
| `/api/v1/users/me` | DELETE | account.delete | Session + step-up | 1/day |
| `/api/v1/consents` | GET / POST / PATCH | consent.* | Session | 30/min |
| `/api/v1/portfolios` | GET / POST | portfolio.list / portfolio.create | Session | 60/min |
| `/api/v1/portfolios/{id}/overview` | GET | portfolio.overview_widget | Session | 60/min |
| `/api/v1/portfolios/{id}/holdings` | GET | portfolio.holdings | Session | 60/min |
| `/api/v1/portfolios/{id}/transactions` | GET / POST | portfolio.add_transaction | Session | 20/min write |
| `/api/v1/portfolios/{id}/csv-import` | POST | portfolio.csv_import | Session + step-up | 3/min |
| `/api/v1/accounts/broker-credentials` | GET / POST / DELETE | account.link_broker_api | Session + step-up | 3/min |
| `/api/v1/accounts/broker-credentials/{id}/sync` | POST | account.broker_sync | Session | 10/hour |
| `/api/v1/analytics/concentration` | GET | analytics.concentration_check | Session | 30/min |
| `/api/v1/analytics/risk-metrics` | POST | analytics.risk_metrics | Session | 30/min |
| `/api/v1/analytics/performance` | GET | analytics.true_performance_krw | Session | 30/min |
| `/api/v1/tax/securities-transaction` | POST | tax.securities_transaction_est | Session | 10/min |
| `/api/v1/tax/dividend-tracker` | GET | tax.dividend_tracker | Session | 30/min |
| `/api/v1/tax/overseas-cap-gain` | POST | tax.overseas_cap_gain_estimator | Session | 10/min |
| `/api/v1/tax/isa-irp-benefit` | POST | tax.isa_irp_benefit | Session | 10/min |
| `/api/v1/etf/compare` | POST | etf.compare | Session | 30/min |
| `/api/v1/disclosures/for-portfolio` | GET | disclosure.latest_for_holdings | Session | 30/min |
| `/api/v1/disclosures/majority-holder-alert` | GET | analytics.major_holder_5pct_alert | Session | 30/min |
| `/api/v1/education/tax-qa` | POST | education.kr_tax_qa | Session | 10/min |
| `/api/v1/export/me` | POST | export.data_portability | Session + step-up | 1/min |
| `/api/v1/admin/feature-registry` | GET / POST / PATCH | admin.feature_registry | Admin | 10/min |
| `/api/v1/admin/kill-switch/{featureId}` | POST | admin.kill_switch | Admin + step-up | 5/min |
| `/ws` | WS | (many) | Session | 10 subs/user |

### 6.4 Authentication & Session Model

- **Primary login**: Kakao OAuth, Naver OAuth (R-2 §6.2, R-3 §7.1). Google as secondary.
- **Session**: HttpOnly, Secure, SameSite=Lax cookie carrying opaque session ID; session stored in Redis. Rotated on privilege change.
- **CSRF**: Double-submit cookie pattern for state-changing endpoints.
- **Step-up authentication** (간편인증) required for `high` risk_level features: KakaoCert / NaverCert / PASS / Toss. Step-up state stored in Redis with 2-minute TTL.
- **JWT**: Not used for web. Reserved for future mobile native clients (sign with short-lived access token + refresh token in secure storage).
- **2FA**: TOTP enrollment offered; 간편인증 preferred by users per R-3.

### 6.5 Rate-Limit Classes

| Class | Default | Enforcement |
|-------|---------|-------------|
| Read-only (low risk_level, high ui_hint frequency) | 60/min/user | Redis sliding window |
| Read-only analytics (costly) | 30/min/user | |
| Write (mid risk_level) | 20/min/user | |
| Admin + sensitive (high risk_level) | 3-10/min/user | + step-up |
| Export / portability | 1/min/user, 5/day/user | PIPA safe-harbor |
| Public unauthenticated | 30/min/IP | |

---

## 7. Compliance Layer (Cross-Cutting)

### 7.1 Prescriptive-Advice Gate

#### 7.1.1 Architecture

The Gate is a NestJS global interceptor chained with a per-handler guard. It sits between handler return and HTTP serialization.

```mermaid
graph LR
    R[Request] --> H[Handler]
    H --> RW[Raw Result]
    RW --> GF{Registry.advisory_risk?}
    GF -- false --> SER[Serialize envelope]
    GF -- true --> RC[Rule-based classifier<br/>regex + denylist]
    RC --> LLM{Needs LLM fallback?<br/>chat / ambiguous}
    LLM -- no --> DEC[Classifier decision]
    LLM -- yes --> LC[LLM classifier<br/>small model]
    LC --> DEC
    DEC -- allow --> APP[Append disclaimer]
    DEC -- rewrite --> RWR[Rewrite to information framing]
    DEC -- refuse --> REF[Replace with refusal envelope]
    APP --> AUD[Audit write]
    RWR --> AUD
    REF --> AUD
    AUD --> SER
```

#### 7.1.2 Location

- **Output interceptor**: applies to every handler marked `advisory_risk: true` in Feature Registry.
- **Handler-level flag**: developers must opt in by flagging the feature entry; interceptor short-circuits when false.
- **Chat surface**: always runs, regardless of feature flag, because LLM free-text outputs are inherently riskier.

#### 7.1.3 Enforcement Strategy

| Stage | Mechanism | Example |
|-------|-----------|---------|
| Stage 1: Rule-based | Regex denylist: `/(팔|매수|매도|buy|sell|rebalance to|target allocation.*of)/i`, verb+ticker co-occurrence, prescriptive modals ("must", "should", "반드시", "~해야") | Fast, deterministic, near-zero false-negative for obvious patterns. |
| Stage 2: LLM classifier | Small model with structured JSON output `{prescriptive, confidence, reason, suggested_rewrite}` | Catches euphemistic prescriptions ("It might be wise to reduce your NAVER position"). |
| Stage 3: Rewrite | LLM rewrites prescriptive phrasing to informational ("Your NAVER position is currently X% of portfolio; the 65th percentile concentration threshold is Y%.") | Preserves user value while staying in-scope. |
| Stage 4: Refusal | If rewrite confidence is low, return structured refusal pointing to the safest alternative feature. | |
| Stage 5: Audit | Every gate decision logged with raw output hash (not content) + decision + redactions. | |

#### 7.1.4 Forbidden vs Permitted Output Examples

Forbidden (per Input 2):
- "Sell Samsung now."
- "Rebalance: -NAVER +Kakao."
- "I recommend buying 100 shares of XYZ."
- "To lower your 2026 tax bill, sell LG Chem and buy Hyundai Mobis."

Permitted (per Input 2):
- "Samsung's P/E is 30% below sector average [Confidence: High, Source: KRX 2026-04-22]. Investment decisions are your responsibility."
- "Your portfolio is 65% concentrated in technology."
- "A common rebalancing heuristic: review quarterly, adjust when asset class deviates ±5% from target."
- "You have an unrealized loss of KRW 1.2M in overseas stocks; under current tax rules, realized overseas losses can offset overseas gains within the same tax year."

### 7.2 PIPA Controls

| Control | Implementation |
|---------|----------------|
| **Consent granularity** | Each consent record pairs `consent_type` (personal_info / credit_info / cross_border / marketing / minor_guardian) with `purpose` (service_provision, analytics, legal_obligation). Users can revoke per-purpose without breaking core service where allowed. |
| **Retention clocks** | Soft-delete sets `users.deleted_at`; a scheduled worker hard-deletes linked PII after retention windows: user data 30 days after deletion request, access logs 1 year, PII access/provision logs 3 years, financial/tax records 5 years (NTA Basic Act). |
| **Encryption at rest** | AES-256 via RDS/S3/ElastiCache encryption; application-layer envelope encryption for broker credentials using KMS CMK in ap-northeast-2. |
| **Encryption in transit** | TLS 1.3 on ALB; mTLS optional between internal services (post-MVP). |
| **Data Portability (Right)** | `export.data_portability` feature: JSON + CSV bundle; delivered via pre-signed S3 URL valid for 1 hour. |
| **Automated-Decision opt-out** | Any feature flagged `advisory_risk: true` offers an explicit opt-out in Consent Center, disabling AI-derived surfaces for that user. |
| **Breach notification SLA** | Incident-response runbook + PIPC notification template; ≤ 72 h. |
| **DPO role** | Designate once users exceed 10,000 or sensitive processing scale reached; DPO contact published in privacy policy. |
| **ISMS-P roadmap** | Planned at ~50K users or KRW 1B revenue, per R-3 §7.5. Pre-audit readiness tasks allocated to I-4 and post-I-4 roadmap. |
| **PIPA 10% ceiling awareness** | Per verification report correction: the 10% ceiling is effective **11 September 2026** (promulgated 10 March 2026), not retroactive to 2023. Risk register acknowledges this near-term escalation. |

### 7.3 AML / 특정금융정보법 Scope

- The MVP **does not custody funds** and **does not execute trades** → baseline 특정금융정보법 coverage is light.
- **KYC collection points** (minimum set, per R-3 advisory): email + OAuth-verified identity, birth year (minor guard), optional phone (간편인증), no Resident Registration Number.
- **Triggers for expanded KYC**: adding any payment rails (subscription billing via PG is the PG's exposure, not ours), adding crypto (post-2027), adding advisory services.
- **Watchlist screening**: Deferred post-MVP; hooks in `AuthModule` for OFAC / FSC sanction screening if advisory license is pursued.

### 7.4 Minor-Age (Under 14) Consent Flow

- `users.birth_year` + `users.is_minor` derived at sign-up.
- If minor: sign-up flow branches to `minor_consents` entry where legal representative (guardian) must provide verifiable consent per PIPA Art. 22-2.
- Verification method (MVP): 간편인증 from guardian's phone + e-signature on consent form; hash stored, raw not retained.
- Minor accounts have reduced feature set: `license_required != "none"` features are forced off; certain advisory_risk features may be disabled.

### 7.5 5% 대량보유 공시 Awareness (R-1 §2.2; R-3 advisory)

- Passive surfacing only: if a user's aggregated position crosses 5% of a company's outstanding shares, the Notification Center shows a disclosure obligation reminder linking to DART guidance.
- App does **not** file disclosures on user's behalf (that is user's legal obligation under FSCMA Art. 147).

### 7.6 Per-Feature × Per-License Decision Matrix

| Feature (representative) | In scope of… | MVP license | Required disclaimers | Gate treatment |
|--------------------------|--------------|-------------|----------------------|-----------------|
| Portfolio overview, holdings list | No financial-investment regulation | none | General ToS | No gate |
| Manual add/edit transaction, CSV import | CIUPA if data has credit-info character | none (user's own data) | Consent + encryption | No gate |
| Link broker API credentials | CIUPA (storing credit info by proxy) | none (user-authenticated flow) | Explicit consent + step-up | No gate |
| Concentration / risk metrics | Edge of 투자자문업 if prescriptive | none | "Information, not advice" | Gate ON |
| Tax estimators | Not regulated; tax calc OK | none | Estimation disclaimer | Gate ON (soft) |
| Dividend calendar | No regulation | none | — | No gate |
| DART disclosure feed | No regulation (public data) | none | Attribution | No gate |
| Target allocation drift view | Information only; prescription = 투자자문업 | none | "Information, not advice" | Gate ON |
| Rebalance prescription (named tickers + quantities) | 투자자문업 | **advisory_fscma** (post-MVP) | Full advisor disclosures | — (deferred) |
| Tax-loss harvesting prescription | 투자자문업 | **advisory_fscma** (post-MVP) | Full advisor disclosures | — (deferred) |
| Robo-managed account | 투자일임업 + Koscom test-bed | **robo_advisor_testbed** (post-MVP) | Full regulatory disclosures | — (deferred) |
| Cross-brokerage MyData aggregation | 신용정보법 (CIUPA) MyData license | **mydata** (post-MVP) | Regulator-mandated disclosures | — (deferred) |
| Community / social portfolio sharing | 유사투자자문업 if unmoderated | **pseudo_advisory** (post-MVP) | Moderation + ToS | — (deferred) |
| FnGuide data exposure | FnGuide commercial license only (Data Feed / MyData-tier); default subscription prohibits consumer exposure (per verification report correction) | **commercial contract** (post-MVP) | Attribution + license compliance | — (deferred) |
| Real-time KRX quotes | Koscom / KRX commercial redistribution | **Koscom contract** (post-MVP) | Data licensing notice | — (deferred) |
| Crypto holdings (post-2027) | 특정금융정보법 heightened | **AML heightened** | Tax + AML disclaimers | — (deferred) |

---

## 8. Component Hierarchy (Frontend)

### 8.1 Tree

```
<App>
├── <AuthProvider>
│   └── <ConsentProvider>  (reads PIPA consents; gates feature availability)
│       └── <FeatureRegistryProvider>  (fetches & caches registry; exposes useFeature(id))
│           └── <I18nProvider>  (ko-KR default; en-US optional post-MVP)
│               └── <ThemeProvider>  (light/dark; accessibility)
│                   └── <Shell>
│                       ├── <TopBar />  (user, notifications, step-up prompt)
│                       ├── <LeftNav />  (minimal; driven by feature.category)
│                       ├── <Dashboard>
│                       │   ├── <WidgetSlot id="overview" featureId="portfolio.overview_widget" />
│                       │   ├── <WidgetSlot id="holdings" featureId="portfolio.holdings" />
│                       │   ├── <WidgetSlot id="allocation" featureId="analytics.concentration_check" />
│                       │   ├── <WidgetSlot id="disclosures" featureId="disclosure.latest_for_holdings" />
│                       │   ├── <WidgetSlot id="tax_soon" featureId="tax.dividend_tracker" />
│                       │   └── <WidgetSlot id="notifications" featureId="notification.center" />
│                       ├── <CommandPalette />  (Cmd+K; lists every registry entry; fuzzy search)
│                       ├── <ChatDrawer />  (LLM; only low+mid risk_level features are callable)
│                       ├── <FormGenerator />  (renders JSON Schema → form; used for mid/high writes)
│                       └── <GlobalModalStack />  (step-up, consent, kill-switch banner)
```

### 8.2 State Management

| State kind | Tool | Rationale |
|------------|------|-----------|
| Server state (API data) | **TanStack Query 5** | Caching, background refetch, optimistic updates, suspense-friendly — matches Feature Registry reactivity (entries keyed by feature ID). |
| Client UI state (drawer open, palette query, selected widget) | **Zustand 5** | Simple global store; no boilerplate; reactive across components. |
| Form state | **React Hook Form + Zod** | Schema derived from Feature Registry `input_schema` (Zod-from-JSON-Schema bridge). |
| Real-time state (quote ticks, notification stream) | **Socket.IO client** writing into TanStack Query cache | Cache-through pattern keeps UI reactive without redux. |
| Session state | HttpOnly cookie; React context for `user` snapshot | Server is authoritative; client reads projection. |

**Why not Redux Toolkit**: Added complexity with no feature payoff for this architecture. Zustand + TanStack Query is now the ecosystem default for React apps of this class (R-2 §6.3). If future needs emerge (complex undo/redo, time-travel), RTK migration is straightforward.

### 8.3 Theming / i18n Hooks

- **Theming**: Tailwind + CSS variables; light/dark via `next-themes`.
- **i18n**: `next-intl` with `ko-KR` as default. All Feature Registry `name` / `description` / advisory disclaimers are translatable resources. English resources stubbed for post-MVP.

---

## 9. Integration Layer

### 9.1 DART Open API Client

```
DartOpenApiClient (NestJS service)
├── authenticate(apiKey): rotate monthly
├── listDisclosures({ corpCode?, dateRange, types[] })
├── getDisclosure({ rceptNo })
├── getFinancialStatements({ corpCode, year, quarter })
├── getMajorHolderFilings({ corpCode })   // for 5% 보고 surface
└── Cache: Redis 15 min for lists, 24h for static filings
```

- Free, official, commercial-use permitted with attribution (R-3 §3.2).
- Rate-limit budget (community-reported 10-20k/day); stay conservative with caching.
- Error handling: exponential backoff on 429/5xx; circuit-breaker with half-open probe.

### 9.2 KRX Data Adapter

```
KrxAdapter (NestJS service)
├── Tier enum: DELAYED_15MIN | EOD | REALTIME (future)
├── getQuote({ ticker, exchange })           // 15-min delayed for MVP
├── getEodBars({ ticker, dateRange })
├── getEtfStatic({ ticker })
├── getSectorClassification({ ticker })      // WICS
└── realtime subscription (post-MVP, requires Koscom contract)
```

- Provider-agnostic interface allows swap-in of Koscom real-time feed without UI churn.
- Delayed-15-min tier populates `stock_prices` hypertable for MVP; real-time tier upgrade is a configuration change, not an architecture change.

### 9.3 Broker API Adapters (User-Credential Flow)

```
BrokerAdapter (abstract interface)
├── authenticate(userCredentials)
├── getHoldings()
├── getTransactions({ dateRange })
├── getOrderHistory({ dateRange })  // read-only MVP; no order placement
└── refreshToken()

Concrete:
├── KisAdapter         (KIS Developers REST + WebSocket)
├── KiwoomAdapter      (Kiwoom REST API — new, cross-platform)
├── NhQvAdapter        (NH QV Open API)
└── EbestAdapter       (eBest Open API)
```

- **User-credential flow** (per R-3 §4.2): user registers their own broker API key in the app. App stores the key envelope-encrypted (KMS). App fetches data on user's behalf using user's credentials. **The app never redistributes broker data across users.**
- Legal characterization: "technical facilitator" pattern per industry practice (not formally blessed by FSC — per verification report correction, framed honestly in risk register).
- **No order execution in MVP.** Read-only adapter methods enforced at interface level.

### 9.4 CSV Importer

```
CsvImporter (NestJS service)
├── detectBroker(file): heuristic by header
├── parseers:
│   ├── KiwoomCsvParser
│   ├── SamsungCsvParser
│   ├── NhCsvParser
│   ├── MiraeAssetCsvParser
│   ├── KbCsvParser
│   └── GenericCsvParser (user-mapped columns)
├── normalize(rows): canonical Transaction shape
├── validate(rows): Zod schema + business rules (FX consistency, chronology)
├── persist({ userId, portfolioId, rows })
└── errorReport: per-row errors surfaced in UI
```

- Raw upload lands in S3 (SSE-KMS, ap-northeast-2). Processed file deleted post-import.
- Parsing runs in worker ECS task, not API tier.

### 9.5 Caching and Backoff Policies

| Target | Strategy |
|--------|----------|
| DART | Redis cache 15 min on lists, 24 h on static filings. Backoff on 429/5xx: 1s → 2s → 4s → 8s (max 3 retries). Circuit opens after 5 consecutive failures. |
| KRX delayed | Redis 5s (market hours) / 60s (after hours) on quotes; Postgres hypertable for EOD. |
| Broker API (user-scope) | Per-user Redis namespace to avoid cross-user cache leakage. Rate-limit per user. |
| CSV importer | No external cache; idempotency key = sha256(file). |

---

## 10. Task Graph (for Planning-Phase Decomposition)

### 10.1 DAG Overview

```mermaid
graph TD
    R1[R-1 Market] --> P1[P-1 Architecture + Feature Spec]
    R2[R-2 Tech Stack] --> P1
    R3[R-3 Regulatory] --> P1
    P1 --> P2[P-2 Roadmap & Sprint Plan]
    P1 --> P3[P-3 Risk Assessment]
    R3 --> P3
    P1 --> I1[I-1 Scaffolding + Core Setup]
    P2 --> I1
    I1 --> I2[I-2 Dashboard + Data Integration]
    I2 --> I3[I-3 Analytics + Reporting]
    I1 --> I4[I-4 Integration Testing + Deployment]
    I2 --> I4
    I3 --> I4
```

Cycle-free; phase integrity R → P → I preserved.

### 10.2 Task Inputs / Outputs Consumed Given This Architecture

| Task | Consumes (from this architecture) | Produces |
|------|-----------------------------------|----------|
| **P-2 Roadmap & Sprint Plan** | Feature list §4 + NFRs §2.3 + DAG §10 + ERD §5.1 + API map §6.3 | Sprint 1..N decomposition, per-feature acceptance criteria, KIS/Kiwoom/NH adapter sprint ordering, data-migration plan |
| **P-3 Risk Assessment** | §11 Risk Register (this doc) + R-3 uncertainty map + Prescriptive-Advice Gate §7.1 + Compliance Decision Matrix §7.6 | Top-10 risk register with probability × impact, mitigation owners, contingency triggers |
| **I-1 Scaffolding** | DB schema §5 + Redis patterns §5.4 + component hierarchy §8 + API skeleton §6 + Feature Registry schema §3.2 + AWS topology §2.4 | Monorepo skeleton (Next.js + NestJS + Prisma + Feature Registry module), initial CI/CD, seed Feature Registry with §4.1 rows, auth + step-up skeletons |
| **I-2 Dashboard + Data Integration** | Widget Slot pattern §8 + Integration Layer §9 + Gate §7.1 + KRX/DART/CSV/broker adapters | Working dashboard with widgets 1, 2, 8, 9, 10, 12, 13; KRX delayed adapter; DART client; CSV importer for top-5 brokers; broker credential flow |
| **I-3 Analytics + Reporting** | Analytics features from §4 + Gate wiring + TimescaleDB schema | True performance, risk metrics, concentration, tax estimators, ETF compare, benchmark compare |
| **I-4 Integration Testing + Deployment** | AWS topology §2.4 + NFRs §2.3 + audit/retention §7.2 + kill-switch §3.2 | Full production deployment with CI/CD, observability, security audit pass, load tests meeting NFRs, kill-switch runbook |

### 10.3 Agent-Type Recommendation Per Task

| Task | Agent type | Quality rationale |
|------|-----------|-------------------|
| **P-2** | sub-agent: `planning-lead` | Sprint decomposition needs a single focused sequencer with deep view of dependencies; collaboration overhead not justified. |
| **P-3** | sub-agent: `planning-lead` | Risk analysis is iterative single-expert work; inputs are bounded (P-1 + R-3). |
| **I-1** | sub-agent: `implementation-lead` | Scaffolding quality is highest with a single opinionated architect making consistent choices; TDD enforced by hook. |
| **I-2** | agent-team: `implementation-lead` + `verification-lead` | Complex feature touching many integrations benefits from concurrent adversarial review; brokerage data correctness is too load-bearing for solo build. |
| **I-3** | sub-agent: `implementation-lead` | Analytics is algorithmic and well-bounded; TDD gives strong correctness signal; single expert suffices. |
| **I-4** | agent-team: `implementation-lead` + `verification-lead` | Full system validation + security audit + deployment cut-over benefits from two perspectives; high blast radius. |

### 10.4 Fork Points — Where Parallel Exploration Improves Quality

| Fork point | Why parallel exploration adds quality |
|------------|----------------------------------------|
| **(a) Broker adapter coverage**: KIS vs. Kiwoom vs. NH REST first | Each broker's API documentation has gaps; forking sprint I-2 into 3 parallel adapter builds lets us pick the two with best fidelity/performance as MVP anchors rather than gambling on one. |
| **(b) CSV schema detection heuristics**: regex vs. ML classifier | Header-based detection may miss variants; forking between a rule-based parser and a small ML classifier lets I-2 pick the superior approach measured against real statement samples. |
| **(c) Prescriptive-Advice Gate LLM classifier**: rule-based-only vs. rule+LLM-hybrid | Forking lets us empirically compare false-negative rates on a curated test corpus of prescriptive/non-prescriptive outputs; quality of Gate is load-bearing for regulatory posture. |
| **(d) Chat Drawer intent routing**: intent classifier vs. retrieval-augmented dispatch | Forking lets us compare UX quality on realistic Korean investor questions. |
| **(e) Portfolio performance attribution**: time-weighted vs. money-weighted vs. both | R-1 §4.4 flags "true" performance as a differentiator; forking tests which presentation resonates best with personas. |

### 10.5 Parallelization Opportunities (Independent Paths)

The following are genuinely independent and can run concurrently within a sprint:

- **DART client** vs. **KRX adapter** vs. **CSV importer** — no shared upstream, testable in isolation.
- **Authentication (OAuth + step-up)** vs. **Feature Registry module** — different modules, different data.
- **Tax engine (deterministic rule set)** vs. **ETF comparison engine** — different data families.
- **Consent Center UI** vs. **Audit Log service** — UI vs. backend.
- **Frontend component library (widgets, palette, chat)** vs. **backend handler implementations** — contract (Feature Registry + API envelope) is the integration point.

### 10.6 Phase Integrity

Every task above is verifiable independently with clear acceptance criteria derived from this architecture (§ references above). No cycles. R → P → I ordering preserved.

---

## 11. Risk Register

| # | Risk | Probability | Impact | Mitigation |
|---|------|-------------|--------|------------|
| 1 | **Advisory Ceiling violation** — a widget or chat output is read as personalized buy/sell prompt, triggering FSC inquiry for unregistered 투자자문업 | Medium | Critical (existential) | Prescriptive-Advice Gate §7.1 with rule + LLM classifier; audit-log-backed; quarterly red-team; kill-switch per feature; mandatory legal review of any new `advisory_risk:true` feature before flag flip. |
| 2 | **MyData decision trap** — product grows past manual/CSV scale before MyData license or partner is in place | Medium | High | Plan MyData partner outreach in P-2; gate "cross-brokerage auto-sync" feature flag until path chosen; communicate limitation transparently to users. |
| 3 | **PIPA compliance gap** under tightening regime (10% cap effective 2026-09-11) | Medium | Critical | ISMS readiness roadmap from I-4; DPO appointment trigger; consent ledger + audit-log immutability enforced at schema level; breach runbook drilled. |
| 4 | **Broker API ToS change** — KIS/Kiwoom/NH unilaterally restrict redistribution or retail API use | Medium | High | Provider-agnostic `BrokerAdapter` interface; CSV fallback always available; adapter health dashboard; one-month notice clauses monitored; graceful degradation. |
| 5 | **Data accuracy drift** — stale/delayed data produces wrong portfolio values, user loses trust | Medium | High | Freshness SLA metric visible in UI; reconciliation job nightly vs. DART + KRX EOD; anomaly detection alerts. |
| 6 | **Feature Registry schema evolution pain** — breaking change to registry requires dashboard re-render | Low | Medium | Registry entries versioned; schema changes additive; deprecation workflow; consumers read by `status` and `version`. |
| 7 | **Real-time data cost escalation** — Koscom commercial pricing exceeds budget when MVP demand justifies real-time | Medium | Medium | Budget RFQ deferred to post-MVP; MVP delivers delayed tier transparently; upgrade is adapter-level. |
| 8 | **Kakao/Naver OAuth outage or rate limit** on primary login path | Low | High | Google OAuth as secondary; 간편인증 rotation across Kakao/Naver/PASS/Toss; circuit breaker + queue. |
| 9 | **JavaScript floating-point precision** leaks into monetary calc, producing visible rounding error | Medium (if undisciplined) | High | Mandate `decimal.js` via ESLint rule + PR-blocking test; integer-Won storage where feasible; unit-test monetary arithmetic corpus. |
| 10 | **5% 대량보유 disclosure exposure** — a user crosses threshold without realizing; possibility of regulator contacting app as context | Low | Medium | Passive notification surface §7.5; clear "your obligation, not ours" disclaimer; DART cross-reference link. |
| 11 | **Cross-border transfer leak** via third-party SaaS (Sentry US, Datadog, Segment) | Medium | High | SaaS allowlist with ap-northeast-2 region requirement; self-hosted error tracking; data map audited quarterly. |
| 12 | **Minor-age consent gap** — underage user signs up without guardian consent | Low | Medium | Sign-up flow birth-year check; `is_minor` → guardian branch; audit test suite. |
| 13 | **Prescriptive-Advice Gate false positive** — blocks legitimate information, degrading UX | Medium | Medium | Observability on gate decisions; A/B compare classifier versions; curated test corpus in CI. |
| 14 | **AWS ap-northeast-2 regional outage** | Low | High | Multi-AZ within region; RTO 1h / RPO 5 min backup strategy; status-page comms template. |

---

## 12. Open Questions / Decisions Deferred to Planning-Lead

### 12.1 Must be resolved by planning-lead in P-1 synthesis or P-2

1. **Sprint sequencing**: which MVP features ship in Sprint 1 vs Sprint 4? Architecture enables any ordering; planning-lead chooses based on team velocity + risk.
2. **Acceptance criteria specificity per feature**: this document sketches but does not bind per-feature gherkin/test-case coverage.
3. **Koscom RFQ timing**: when to request commercial real-time data pricing (post-MVP decision, but the planning-lead should set the trigger threshold — users / ARR).
4. **MyData partner vs. self-license path**: planning-lead should commission partner outreach or defer; R-3 recommends partner for early stage.
5. **Broker adapter priority order**: KIS first? Kiwoom first? Both? NH? Fork §10.4(a) suggests parallel; planning-lead picks resource allocation.
6. **LLM provider for Chat Drawer and Gate classifier**: Claude API vs. OpenAI vs. Korean LLM (HyperCLOVA X, KOREAI). Data-residency and cost are decision axes.
7. **Fork evaluation cadence**: when do we converge each fork (§10.4 a-e)?
8. **Observability stack commit**: CloudWatch-only vs. Grafana+Prometheus add-on — R-2 defers; planning-lead should commit.
9. **Admin console build-vs-buy**: lightweight internal tool vs. full-fledged back-office.
10. **ISMS vs ISMS-P certification target date**: planning-lead should set a forecasted calendar tied to user growth projections.

### 12.2 Legal Counsel Dependent (per R-3 uncertainty map + verification advisories)

1. Exact text of advisory disclaimers (Gate post-processing appends legally-reviewed text — legal must approve once per locale).
2. Broker API ToS reviews (KIS, Kiwoom, NH, eBest) — legal must confirm user-credential flow is contractually compliant.
3. FnGuide Data Feed commercial-license option (not MVP; legal to evaluate if/when fundamentals depth warranted).
4. 유사투자자문업 notification vs. unregulated positioning — legal to bless final feature set before launch.
5. Minor-age consent verification method acceptability (guardian 간편인증 + e-sig) — legal to confirm meets PIPA Art. 22-2.
6. Cross-border transfer data map sign-off.
7. Audit-log retention policy sign-off (1y / 3y / 5y tiers).
8. 5% 대량보유 passive-surface disclaimer language.

---

## 13. pACS Self-Assessment

**Overall score: 86 / 100**

| Criterion | Score | Justification |
|-----------|-------|---------------|
| **Architectural Coherence** | 88 | Schema-driven Hybrid is specified end-to-end: Feature Registry schema drives UI (widget/palette/form/chat), handler invocation, compliance gating, audit, rate-limit, and per-feature kill-switch. Mermaid component diagram, AWS topology, and ERD are consistent with each other. The Thin UI + Feature Registry + Handler + Compliance + Data + Integration five-layer decomposition maps cleanly to module structure and ownership. Minor deduction: some cross-concerns (rate-limit metadata vs. dedicated policy table) are pragmatically co-located in Feature Registry rather than normalized. |
| **Regulatory-Constraint Integration** | 89 | Every regulatory advisory from R-3 and the verification report is addressed: Advisory Ceiling (Prescriptive-Advice Gate), MyData scope (manual entry + CSV + user-credential flow in MVP), PIPA 10% cap with corrected 2026-09 effective date, 특정금융정보법 AML hooks, 5% 대량보유 passive awareness, 신용정보법 beyond MyData, minor-age (PIPA Art. 22-2) flow, FnGuide conditional language, per-feature × per-license matrix. Gate architecture is concrete (rule + LLM + rewrite + refuse + audit). Minor deduction: the ISMS-P roadmap lands in compliance layer but does not yet specify a calendar trigger — deliberately deferred to planning-lead. |
| **Extensibility (Feature Registry fitness)** | 87 | Registry schema captures the five things a dashboard + compliance system needs from each feature: what, how rendered, how risky, advisory sensitivity, what license triggered. New-feature workflow is explicitly "one registry write + one handler." Version + status + kill_switch give safe evolution. Minor deduction: cross-feature composability (a feature that chains two other features' outputs) is not first-class — acceptable for MVP but noted. |
| **Testability** | 83 | TDD can be enforced per handler (input_schema is a machine-testable contract). Feature Registry entries are themselves schema-validated. Gate has a curated test-corpus strategy. ERD and envelope contract give stable fixtures. Deduction: frontend testing strategy (Playwright flow selection, screenshot baselines) is sketched (§8 component hierarchy) but not scripted per feature — that belongs to P-2. Gate LLM classifier reliability requires live evaluation harness that this doc describes but does not bake. |
| **Actionability for Planning-Lead** | 84 | The planning-lead can directly decompose: feature list has 34 MVP entries mapped to ui_hint / risk_level / data_sources / license; DAG with agent-type per task; fork points with justification; parallelization opportunities explicit; open questions enumerated. Deduction: the document intentionally avoids sprint-level acceptance criteria and sprint calendaring (that is planning-lead's job); a less-experienced planner might want more. |

**Areas where score could improve with additional effort (beyond current scope)**:
- Concrete Gate test-corpus seeded with 200+ labeled examples (+2-3 on Testability)
- Per-feature acceptance-criteria stubs (+2 on Actionability)
- Data migration / seeding plan for development vs. production environments (+1 on Extensibility)
- Observability spec (metric names, SLO targets per feature) (+1 on Testability)

**Confidence the planning-lead has what they need**: High. Every cross-cutting decision is either made here with citation to the research input, or explicitly deferred with the decision axis called out in §12.

---

*Architecture document produced by workflow-architect sub-agent (first role) for workflow wf-portfolio-001, step P-1.*
*To be synthesized by planning-lead (second role) into the final `output-planning-P1-en.md`.*
*This document is the English primary version. Korean translation to be produced by @translator agent after planning-lead synthesis.*
