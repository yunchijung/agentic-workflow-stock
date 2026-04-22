# Sentry setup (I-4 §F)

## Organization / project
- Org: `stockapp` (Sentry Team plan, EU data region NOT required — KR residency is for PII; Sentry event data does not contain PII by policy)
- Projects: `stockapp-web` (Next.js), `stockapp-api` (NestJS)

## Env vars consumed by app
- `SENTRY_DSN` — per-project DSN, injected via ECS task definition from Secrets Manager
- `SENTRY_ENVIRONMENT` — matches `environment` Terraform variable (dev/staging/prod)
- `SENTRY_RELEASE` — `${GIT_SHA}` set at build time
- `SENTRY_TRACES_SAMPLE_RATE` — 0.10 prod, 1.0 dev

## PII scrubbing
- Enable default scrubbers + custom: strip `X-KIS-Token`, `X-HyperCLOVA-Token`, `authorization`, `set-cookie`.
- Never capture request bodies from `POST /api/chat` (Gate-bound user text can echo the input).

## Alerts
- Error rate > 1% for 5 min → Slack `#stockapp-incidents`
- New issue with `level:error` AND `module:gate` → PagerDuty P1 (Gate regression is launch-critical per HR-12)

## Sign-off evidence
Link the Sentry project settings page in PRODUCTION-READINESS.md before go-live.
