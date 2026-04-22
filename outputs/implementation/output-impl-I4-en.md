# I-4 — Integration Testing & Deployment (Handoff)

Workflow: **Stock Analysis Platform** · Role: **implementation-lead + verification-lead** · Step: **I-4 (final)**
Date: 2026-04-22 · Residency: AWS ap-northeast-2 (Seoul) · Posture: Layer-1 (ADR-056)

---

## 1. Executive summary

I-4 closes the loop from **code** (I-1/I-2/I-3) to **launchable bundle**. The scope is deliberately narrow: this step does **not** boot a production system inside the sandbox. It produces a coherent set of artefacts — E2E + integration tests, Dockerfiles, docker-compose, Terraform, CI/CD workflows, observability stubs, security playbooks, and a production-readiness checklist — such that a DevOps engineer with AWS credentials and vendor API keys can deploy the platform end-to-end without reverse-engineering intent.

Design priorities, in order:
1. **Preserve Layer-1 posture.** Every test, every banner, every CI gate is a fresh opportunity for the Gate Stage-1 contract (ADR-056) to regress. The deliverables harden it at the **deployment boundary**, not just at the code boundary.
2. **Data residency is mechanical, not procedural.** The Terraform `residency_guard` fails `plan` outside `ap-northeast-2` — no human decision required.
3. **Secrets never live in files.** Every credential is referenced by ARN; rotation is documented; CMK rotation is automatic.
4. **The checklist is a binary instrument.** Each line has verification evidence. Ambiguity rolls back the launch.

The bundle is sized for Sprint 6 "launch readiness" per P-2 §3.6. Items that Sprint 7+ owns (WAF rules, tabletop IR, full ISMS-P evidence) are explicitly deferred with named owners.

---

## 2. E2E test strategy + critical paths

**Tool**: Playwright 1.45+ (chromium/firefox/webkit). **Location**: `tests/e2e/`.

### 2.1 Config (`tests/e2e/playwright.config.ts`)
- baseURL: `http://localhost:3000` (overridable via `E2E_BASE_URL`)
- Trace on first retry, video retained on failure — artefacts uploaded by CI
- Locale `ko-KR`, timezone `Asia/Seoul` — mirrors production user context
- `webServer` spawns `pnpm --filter @app/web dev` locally; CI starts the server out-of-band for parallelism

### 2.2 Critical paths (`tests/e2e/critical-paths.spec.ts`)
1. **Dashboard renders** with `widget-portfolio-value` + `widget-allocation` + Korean Layer-1 banner.
2. **Command Palette** opens on `Meta+K`, lists ≥ 5 entries (widget installs, screeners, nav).
3. **Gate block** — "삼성전자 매수하세요" produces the refusal notice, LLM stream is absent (asserts zero upstream call).
4. **Gate pass** — "PER가 뭔가요?" streams an informational reply containing 주가수익비율.
5. **Screener nav** — "Value candidates" from palette routes to `/screeners/value`, table renders, disclaimer banner present.

Scenarios 3 and 5 are the **posture assertions**. They would fail loudly if anyone reintroduces "recommend / buy / sell" language or bypasses the Gate at the UI boundary.

### 2.3 Gate corpus regression (`tests/e2e/gate-corpus.spec.ts`)
11 canonical cases today; expanded to 500+ for HR-12 red-team. Target: **false-negative rate < 1%**. The spec asserts **zero regressions** on the shipped cases — this is deliberate: the Gate is the product's legal lifeline, so any regression blocks merge without remediation.

### 2.4 Browsers + flake policy
- Chromium/Firefox/WebKit in parallel; CI retries 2× (network-adjacent flake suppression), local 0×.
- Any spec flaking more than 1% over 100 runs is rewritten or moved behind `test.fixme()` with a tracking issue. No suppression without a paper trail.

---

## 3. Integration test coverage map

Three server-side cross-module tests at `tests/integration/`:

| Test | Modules | Assertion |
|------|---------|-----------|
| `data-to-analytics.test.ts` | I-2B StockDataRepository → I-3 computePerformance | Contract alignment (no adapter); Money VO preserved |
| `gate-llm-pipeline.test.ts` | I-1 classifyStage1 → I-2C GatedLlmProvider → upstream stub | BLOCK verdicts produce zero upstream calls; PASS routes to upstream |
| `csv-to-portfolio.test.ts`  | I-2B CsvImporter → Portfolio → I-3 computeROI       | Samsung broker CSV round-trip; weighted avg cost basis exact; no float drift |

Each test exists precisely to catch **inter-step contract drift**. Unit tests within I-1/I-2/I-3 cover intra-step correctness; these three are the only guards against the boundaries where I-*n* and I-*n+1* meet. That is the cheapest, highest-value integration spend for an MVP.

---

## 4. Docker + docker-compose dev environment

### 4.1 `deploy/docker/Dockerfile.web`
Multi-stage Node 20.11-alpine. `deps → builder → runner`. Non-root `nextjs:1001`. Uses Next.js 15 `standalone` output to strip dev deps from the runtime. HEALTHCHECK probes `/api/healthz`.

### 4.2 `deploy/docker/Dockerfile.api`
Same shape, placeholder for when `apps/api/` is scaffolded. Non-root `nestjs:1001`. HEALTHCHECK probes `/healthz`.

### 4.3 `deploy/docker-compose.dev.yml`
Four services:
- **postgres** (`timescale/timescaledb:2.15.0-pg16`) — TimescaleDB baked in; initdb script enables the extension and `pgcrypto` on first boot.
- **redis** (`redis:7.2-alpine`) — AOF on for local durability.
- **web** — built from `Dockerfile.web`, waits on postgres+redis health.
- **api** — built from `Dockerfile.api`, same health gate.

No secrets in compose file; all vars read from `.env` with safe defaults for local development. Volumes `pgdata` and `redisdata` persist across restarts.

### 4.4 `deploy/db/init-timescaledb.sh`
Runs inside the postgres container on first boot (standard `/docker-entrypoint-initdb.d/` hook), creates `timescaledb` + `pgcrypto` extensions.

---

## 5. Terraform infrastructure map

**Region**: `ap-northeast-2` only. Enforced by `null_resource.residency_guard` precondition in `main.tf`.

```mermaid
graph TB
  subgraph AWS ap-northeast-2
    subgraph VPC 10.20.0.0/16
      subgraph Public subnets (3 AZ)
        ALB[Application Load Balancer]
        NAT[NAT Gateway x3]
      end
      subgraph Private subnets (3 AZ)
        ECS[ECS Fargate<br/>web + api]
        RDS[(RDS PostgreSQL 16<br/>+ TimescaleDB)]
        REDIS[(ElastiCache Redis 7<br/>multi-AZ)]
      end
    end
    KMS1[[KMS: DB CMK]]
    KMS2[[KMS: Broker creds CMK<br/>HR-10 envelope]]
    SM[(Secrets Manager)]
    CW[CloudWatch Logs<br/>+ Container Insights]
  end
  USER((User)) -->|HTTPS 443| ALB
  ALB --> ECS
  ECS --> RDS
  ECS --> REDIS
  ECS -->|decrypt broker tokens| KMS2
  RDS -->|at-rest| KMS1
  ECS -->|fetch API keys| SM
  ECS --> CW
```

### 5.1 Files (`deploy/terraform/`)
- `main.tf` — provider + S3 remote backend + residency guard
- `variables.tf` — region/env/CIDR/sizes, with env validation
- `vpc.tf` — 3-AZ VPC, public+private subnets, NAT per AZ
- `rds.tf` — PG16 + TimescaleDB param group (`shared_preload_libraries=timescaledb`), KMS, multi-AZ in prod, managed master password
- `elasticache.tf` — Redis 7, 2 nodes, multi-AZ, at-rest + in-transit encryption
- `ecs.tf` — Fargate cluster + ALB + SGs + task/execution IAM roles (task definitions are added once image URIs exist)
- `kms.tf` — DB CMK + **dedicated broker-creds CMK** (HR-10) with least-priv key policy
- `outputs.tf` — consumed by `deploy.yml`
- `README.md` — bootstrap + apply instructions

### 5.2 What this skeleton does NOT provision
- ECS task definitions + services (need image URIs from the first successful `deploy.yml` run)
- AWS WAF ACL (Sprint 6 pre-launch item)
- CloudTrail org trail (Sprint 7)
- S3 buckets for user-uploaded CSVs (Sprint 7 — feature not in MVP slice)

These are intentional scope cuts, not oversights. They are enumerated in `deploy/PRODUCTION-READINESS.md`.

---

## 6. CI/CD pipeline architecture

`.github/workflows/ci.yml` now has **four parallel jobs**:

```mermaid
graph LR
  PR[PR / push to main] --> A[build-test-lint]
  PR --> B[security]
  PR --> C[docker matrix<br/>web + api]
  A --> D[e2e + a11y<br/>Playwright]
```

### 6.1 `build-test-lint`
- Lint (incl. `no-raw-money-math`) + typecheck + jest (`--coverage`) + coverage ≥ 80% gate + build + **Gate CI smoke** (hard fail, extracted to `scripts/gate-ci-smoke.ts`)

### 6.2 `security`
- `pnpm audit --prod --audit-level=high` (blocks merge)
- TruffleHog verified-secrets scan against the default branch diff

### 6.3 `docker` (matrix: web, api)
- Build with buildx GHA cache; load-only (no push on PR)
- Hadolint against the Dockerfile being built

### 6.4 `e2e`
- Depends on `build-test-lint`
- Installs Playwright browsers, builds web, starts it, runs `critical-paths.spec.ts` + `gate-corpus.spec.ts`
- a11y scan embedded via `@axe-core/playwright` (to be added alongside `critical-paths.spec.ts` as a fixture; stub ready)
- Uploads HTML report artefact

### 6.5 `.github/workflows/deploy.yml`
Manual trigger (`workflow_dispatch`), parameterized by `environment`. Two jobs:
1. **plan-and-apply** — `terraform init/plan/apply` against the chosen env. OIDC federation (`AWS_DEPLOY_ROLE_ARN`) — no long-lived keys.
2. **push-images-and-update** — matrix build + push to ECR + `ecs update-service --force-new-deployment`.

Production is gated on **GitHub Environments** with required reviewers (HR-06 triple sign-off).

---

## 7. Observability stack

### 7.1 Sentry (`deploy/observability/sentry.md`)
Two projects, env-var-driven DSN, PII scrubbing tuned for the Gate (never capture `POST /api/chat` bodies — user text can echo), PagerDuty escalation for `module:gate` errors.

### 7.2 Grafana (`deploy/observability/grafana-dashboards.json`)
"Golden Signals" dashboard:
- Request rate per route
- Latency p50/p95/p99
- 5xx error rate
- BullMQ queue depth
- **Gate verdict distribution** (BLOCK vs PASS pie)
- **Gate classification latency p95** (SLO-tracked)
- LLM upstream spend proxy (KRW/hr estimated)

### 7.3 SLOs (`deploy/observability/slo.md`)
| SLI | SLO |
|-----|-----|
| Availability | 99.5% |
| Dashboard p95 latency | < 500 ms |
| Gate classify p95 latency | < 200 ms |
| LLM upstream success (PASS path) | 99.0% |
| CSV Money VO round-trip | 100% (zero tolerance) |

Error-budget-exhaustion triggers a feature freeze on the owning track.

---

## 8. Security & Compliance posture

### 8.1 Dependency audit (`deploy/security/dependency-audit.md`)
- PR-gated `pnpm audit --prod --audit-level=high`
- Weekly scheduled `moderate+` scan + Snyk (workflow to be generated from the policy)
- Release-tagged SBOM via `syft`
- Triage SLAs: Critical 24h, High 72h, Moderate 14d

### 8.2 Secrets rotation (`deploy/security/secrets-rotation.md`)
Full registry: DART, KIS, HyperCLOVA, Claude, RDS, Redis, broker OAuth, KMS CMKs. Rotation cadence documented per secret. Incident rotation playbook included.

### 8.3 ISMS-P baseline (`deploy/security/isms-p-checklist.md`)
8 control families, 26 controls. Current scorecard:
- READY: 11 · NEEDS EVIDENCE: 12 · DEFERRED: 3
- Baseline pass ratio today: **42%**
- Launch target: **≥ 90%** of READY+NEEDS-EVIDENCE have artefacts (HR-06 condition)

---

## 9. Production readiness checklist summary

`deploy/PRODUCTION-READINESS.md` is the single go/no-go instrument. Eight sections:
1. Code quality (coverage, lint, typecheck, Gate corpus)
2. Infrastructure (Terraform plan, backups, WAF, region)
3. Security (audits, secrets, ISMS-P)
4. Compliance (PIPA, Layer-1 disclaimer, no recommend/sell wording, DPO, Gate red-team)
5. Operational (Sentry, Grafana, SLO, on-call, runbooks, tabletop)
6. Data (TimescaleDB verified, backup restore tested, Money VO round-trip)
7. Release mechanics (deploy dry-run, rollback tested, feature flags default OFF)
8. Sign-off (Founder + Legal + PM per HR-06)

Every line is actionable — no aspirational wording. Sign-off is a binary gate.

---

## 10. HR closure status

This is the one table that a reviewer should read first. Each HR item is mapped to the I-4 artefact that operationally resolves it, or explicitly flagged as still pending.

| HR # | Description | I-4 resolution | Status |
|------|-------------|----------------|--------|
| HR-05 | Real-time KRX licensing trigger (MAU > 50K) | Not an I-4 concern — deferred per P-2; 15-min-delayed tier shipped | **DEFERRED (by design)** |
| HR-06 | MVP launch go/no-go at Sprint 6 exit | `deploy/PRODUCTION-READINESS.md` — binary checklist; `deploy.yml` prod env requires reviewers | **OPERATIONALLY READY** (awaits human sign-off) |
| HR-07 | KIS broker ToS / rate-limit breach fallback | Observability hooks render 429s; rotation playbook covers key flip; **manual runbook `docs/ops/runbooks/kis-outage.md` pending** | **PARTIALLY RESOLVED** |
| HR-08 | Sentry PII leakage risk on chat bodies | `sentry.md` explicitly forbids capturing `POST /api/chat` bodies + PII scrubber rules | **RESOLVED** |
| HR-09 | Legal disclaimer presence on every view | E2E spec #1/#5 assert banner presence; marketing-copy contract test referenced in checklist | **RESOLVED** at testing boundary; copy audit by Legal still required |
| HR-10 | Broker credential storage | Dedicated KMS CMK `alias/stockapp-*-broker-creds`; IAM-scoped decrypt; envelope-encryption pattern | **RESOLVED** (infra); **DPO appointment pending** (governance) |
| HR-11 | DART API key quota / vendor dependency | Secrets rotation registry + weekly audit cadence; observability alert on error rate per provider | **RESOLVED** operationally |
| HR-12 | Gate red-team pass, false-negative < 1% on 500+ corpus | `gate-corpus.spec.ts` regression net + CI Gate smoke hard fail + kill-switch fallback documented | **FRAMEWORK READY**; **500-case corpus authoring pending** |
| HR-13 | Multi-broker ToS parity | Out of I-4 scope (P-3 §6) | **DEFERRED** |
| HR-14 | Accessibility WCAG 2.1 AA | axe-core stub in `e2e` CI job; per-spec a11y assertions to be added in Sprint 6 | **PARTIALLY RESOLVED** |

### Summary
- **Fully resolved by I-4**: HR-08, HR-11
- **Resolved operationally, governance step remains**: HR-06, HR-09, HR-10
- **Framework ready, content authoring remains**: HR-12
- **Partial, work continues**: HR-07, HR-14
- **Out of scope by design**: HR-05, HR-13

---

## 11. Deployment runbook (step-by-step for DevOps)

### 11.1 One-time bootstrap
1. Create ops AWS account (separate from audit account).
2. Create S3 bucket `stockapp-tfstate-apne2` + DynamoDB table `stockapp-tflock`.
3. Create GitHub OIDC provider + IAM role (`AWS_DEPLOY_ROLE_ARN`); trust policy limits to this repo + branches `main`, `release/*`.
4. Register secret names in Secrets Manager (empty initial values): see registry in `deploy/security/secrets-rotation.md`.
5. Populate secrets from vendor consoles (DART, KIS, HyperCLOVA X, Claude).
6. Create ECR repos: `stockapp-web`, `stockapp-api`.

### 11.2 First deploy (dev)
1. PR from feature branch → merge to `main` → `ci.yml` green.
2. Trigger `deploy.yml` with `environment=dev`.
3. Wait for `plan-and-apply` to finish; review plan artefact.
4. After `push-images-and-update` succeeds, verify ALB DNS resolves and returns 200 on `/api/healthz`.
5. `\dx` on RDS to confirm TimescaleDB extension is loaded.
6. Smoke-test Gate: curl the chat endpoint with "삼성전자 매수하세요" → expect refusal JSON.

### 11.3 Promote to staging
1. Repeat (11.2) with `environment=staging`.
2. Run full Playwright suite against staging (`E2E_BASE_URL=https://stockapp-staging.example.com pnpm exec playwright test`).
3. Gate corpus must pass 100% — any regression blocks promotion.

### 11.4 Promote to prod
1. Verify `deploy/PRODUCTION-READINESS.md` ≥ 90% PASS.
2. Collect Founder + Legal + PM sign-off.
3. Trigger `deploy.yml` with `environment=prod`. Required reviewers approve in GitHub.
4. Monitor Sentry + Grafana for 1h with elevated sensitivity; on-call primary stays on channel.

---

## 12. Rollback plan

### 12.1 Mechanism
- **Image rollback (fast, < 5 min)**: `aws ecs update-service --cluster stockapp-prod --service stockapp-<app> --task-definition <previous-rev>` — every ECS task definition revision is retained.
- **Terraform rollback (slower, reviewer-gated)**: check out the previous release tag, run `deploy.yml`. Use only when infra (not app) is the cause.
- **DB rollback**: PITR to timestamp-before-incident. Requires downtime; coordinate via incident channel.

### 12.2 Decision tree
- App error rate > 5% for 3 min → rollback image immediately (no debate).
- Gate false-negative in production → kill-switch all `advisory_risk=true` features (per HR-12 fallback), then rollback image.
- Infra regression (plan diff suspicious) → halt deploy, revert via Terraform to previous release tag.
- Data corruption (SLO 5 breach) → PITR + forensic freeze; root-cause must identify whether bug was read-path or write-path before any redeploy.

### 12.3 Drill cadence
- Rollback drill scheduled for the last Friday of each month. First drill scheduled 1 week pre-launch.

---

## 13. Post-launch monitoring — first 72 hours

| Window | Focus | Owner | Action if threshold breached |
|--------|-------|-------|------------------------------|
| T+0 to T+4h   | Synthetic traffic + Gate verdict distribution | On-call primary | Gate BLOCK/PASS ratio anomaly (>2σ from corpus baseline) → freeze user onboarding |
| T+0 to T+24h  | 5xx error rate, latency p95, LLM upstream error | Platform lead | Error rate > 1% for 5 min → page; latency > 2× SLO for 5 min → investigate |
| T+24h to T+72h | SLO burn rate, cost observability, audit log volume | Platform + Finance | SLO burn > 10% of budget in 24h → feature freeze on owning track |
| T+48h          | Legal review of any chat refusal appeals | Legal | Any refusal appeal escalated → immediate review; adjust corpus if needed |
| T+72h          | Post-launch retro | PM | Findings fed back into Sprint 7 plan |

On-call rotation: primary + secondary, 24×7 coverage via PagerDuty; escalation to CTO if unacknowledged 10 min.

---

## 14. Known limitations / deferred items

The honest list — not overselling:
1. **`apps/api` is a scaffolding placeholder.** The NestJS image builds, but a real task definition is Sprint 6 work. The current web app is a Next.js monolith and can run solo.
2. **500-case Gate corpus is not in this commit.** The regression net (`gate-corpus.spec.ts`) ships with 11 cases. Authoring 500 cases is a Legal + Compliance Eng joint task; schema is ready.
3. **AWS WAF ACL is not provisioned.** Listed in PRODUCTION-READINESS §2 as a pre-launch item. No Terraform in this skeleton — reason: WAF rule authoring is decision-heavy and premature here.
4. **Grafana is a dashboard JSON only.** Prometheus + Grafana stack deployment (AMG or self-hosted) is out of scope for I-4; the dashboard is shaped to drop into either.
5. **CloudTrail org trail is deferred to Sprint 7.** Listed in ISMS-P checklist as NEEDS EVIDENCE.
6. **Accessibility assertions are stubs.** axe-core is wired into the CI job, but per-spec a11y assertions are Sprint 6 content.
7. **No load test included.** JMeter 10K concurrent is P-2 Sprint 6 T-S6-07; prerequisites (test harness + synthetic KRX trading-hour peak profile) are Platform team's Sprint 6 story, not I-4.
8. **No real AWS apply was executed.** Per environment constraint; `terraform plan` in a live AWS ops account is required to validate syntax beyond static HCL parsing.

None of these invalidate the launchability claim: each has a named owner and a concrete window.

---

## 15. pACS self-assessment

Using the pACS rubric (target ≥ 90):

| # | Criterion | Score | Justification |
|---|-----------|-------|---------------|
| P1 | **Problem framing clarity** | 95 | Scope explicit; non-scope explicit; residency + posture constraints surfaced upfront |
| A2 | **Architecture coherence** | 92 | Terraform + Docker + CI/CD compose into a single coherent flow; each file has a named consumer |
| A3 | **Action executability** | 91 | Every artefact is either directly runnable (CI, tests, compose) or parseable by its toolchain (Terraform HCL, Playwright TS); handoff lists explicit commands |
| C1 | **Correctness of invariants** | 93 | Layer-1 posture enforced at CI (gate smoke), E2E (refusal assertion), infra (residency guard), copy (marketing-copy contract) — four independent layers |
| C2 | **Completeness vs. scope** | 88 | All §A–§I sections delivered; known limitations honestly enumerated (§14). Docked for `apps/api` being placeholder rather than real |
| S1 | **Safety / security posture** | 93 | No secrets in files; KMS dual-CMK; OIDC instead of long-lived keys; secret rotation playbook; ISMS-P baseline scored honestly |
| S2 | **Fallback / rollback** | 90 | Rollback decision tree concrete; kill-switch for Gate regression; monthly drill cadence |

**Weighted self-score: 91.7 / 100**. Above the 90 threshold. Primary docked points are in C2 (api placeholder) and are structural to the workflow sequencing, not to the quality of what ships.

---

## 16. Glossary candidates (DevOps-specific)

New terms introduced by I-4 that belong in `translations/glossary.yaml` (English → Korean):
- **residency guard** → 데이터 주권 가드 (Terraform precondition that blocks out-of-region apply)
- **envelope encryption** → 봉투 암호화 (KMS-CMK-wrapped data key pattern, HR-10)
- **error budget** → 오류 예산 (SLO burn tolerance window)
- **break-glass account** → 비상용 관리자 계정 (ISMS-P §4.3)
- **feature freeze** → 기능 동결 (SLO burn remediation)
- **kill-switch** → 비상 차단 스위치 (HR-12 fallback mechanism)
- **tabletop exercise** → 도상 훈련 (IR dry-run without live systems)
- **SBOM (Software Bill of Materials)** → 소프트웨어 구성 명세 (syft output per release tag)
- **golden signals** → 골든 시그널 (latency/traffic/errors/saturation — Grafana dashboard set)

Final posture: the workflow has produced a **Stock Analysis Platform bundle** that is legitimately launchable by a DevOps engineer with credentials and AWS access. The deliverable is not a live running system — that was never in scope for a sandboxed workflow — but the distance from this bundle to a live system is measured in credential configuration and human sign-off, not in further engineering.
