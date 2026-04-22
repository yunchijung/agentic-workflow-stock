# Production Readiness Checklist

Single source of truth for the MVP go/no-go decision (HR-06). Every line is **actionable**: each has explicit verification evidence. Target ≥ 90% PASS before Founder + Legal + PM sign-off.

## 1. Code quality
- [ ] Jest coverage ≥ 80% (CI `build-test-lint` enforces in `ci.yml` step "Coverage threshold")
- [ ] `pnpm lint` clean, incl. `no-raw-money-math` rule (I-1)
- [ ] `pnpm typecheck` clean
- [ ] Gate corpus ≥ 500 cases with false-negative rate < 1% (HR-12; `tests/e2e/gate-corpus.spec.ts` is the regression net, production corpus lives in `tests/gates/corpus/`)
- [ ] No TODO/FIXME tagged `launch-blocker`

## 2. Infrastructure
- [ ] `terraform plan` reviewed + stored as artifact for the final release tag
- [ ] RDS backup retention = 30d (prod); PITR enabled
- [ ] ElastiCache `snapshot_retention_limit = 7` (prod)
- [ ] KMS CMKs created with `enable_key_rotation = true`
- [ ] Residency guard (`null_resource.residency_guard`) passes; region = `ap-northeast-2`
- [ ] ALB WAF ACL attached
- [ ] CloudWatch log groups retention = 365d

## 3. Security
- [ ] `pnpm audit --prod --audit-level=high` clean on release tag
- [ ] TruffleHog secret scan clean against default branch diff
- [ ] All API keys in Secrets Manager (see `deploy/security/secrets-rotation.md` registry)
- [ ] ISMS-P baseline: ≥ 90% of READY+NEEDS-EVIDENCE controls have artifacts (`deploy/security/isms-p-checklist.md`)
- [ ] Broker credentials envelope-encrypted with `alias/stockapp-prod-broker-creds` (HR-10)
- [ ] Hadolint clean on both Dockerfiles

## 4. Compliance
- [ ] PIPA consent ledger (I-1 schema) live; consent UI deployed
- [ ] Layer-1 disclaimer (HR-09) renders on every dashboard route + chat refusal
- [ ] No "recommend / buy / sell" wording anywhere in UI copy (ADR-056; `tests/contracts/marketing-copy.test.ts`)
- [ ] DPO designated and contact published (HR-10)
- [ ] Gate red-team pass signed off by Legal (HR-12)
- [ ] Cross-border data transfer review — none (ADR-056)

## 5. Operational
- [ ] Sentry configured for `stockapp-web` and `stockapp-api` (`deploy/observability/sentry.md`)
- [ ] Grafana "Golden Signals" dashboard deployed (`deploy/observability/grafana-dashboards.json`)
- [ ] SLOs defined + alert rules wired (`deploy/observability/slo.md`)
- [ ] On-call rotation defined in PagerDuty (primary + secondary)
- [ ] Runbooks linked: `docs/ops/runbooks/` (gate-regression, csv-import-failure, llm-outage, rds-failover, secret-rotation)
- [ ] Tabletop incident exercise completed once; minutes filed

## 6. Data
- [ ] TimescaleDB extension verified post-apply (`\dx` on RDS)
- [ ] Sample data ingested for smoke test (DART + KRX fixtures)
- [ ] Backup restore tested into a scratch RDS (at least once)
- [ ] CSV importer Money VO round-trip test green (`tests/integration/csv-to-portfolio.test.ts`)

## 7. Release mechanics
- [ ] `.github/workflows/deploy.yml` dry-run against `dev` green
- [ ] Rollback plan tested (previous image tag redeploy < 5 min)
- [ ] Feature flags default OFF for any `advisory_risk=true` feature (HR-12 fallback)
- [ ] Release notes drafted

## 8. Sign-off
| Role | Name | Date | Signature/PR link |
|------|------|------|-------------------|
| Founder |  |  |  |
| Legal   |  |  |  |
| PM      |  |  |  |

Override requires triple sign-off per HR-06.
