# Service Level Objectives (I-4 §F)

| # | SLI | SLO | Error budget (30d) | Owner |
|---|-----|-----|--------------------|-------|
| 1 | Availability — HTTP 2xx/3xx ratio at ALB | 99.5% | 3h 36m | Platform |
| 2 | Dashboard render latency (p95, root `/`) | < 500 ms | 5% of requests | Frontend |
| 3 | Gate classification latency (p95, classifyStage1) | < 200 ms | 5% of calls | Compliance Eng |
| 4 | LLM upstream success (non-blocked path) | 99.0% | 7h 12m | Platform |
| 5 | CSV importer correctness (Money VO round-trip) | 100% (zero tolerance) | 0 | Data |

## Policy
- When a 30-day error budget for SLO 1–3 is exhausted, a **feature freeze** on the owning track kicks in until the next window.
- SLO 5 has zero tolerance: any Money VO corruption triggers a P1 incident and a rollback to the last known-good tag.

## Data sources
- ALB access logs → CloudWatch → Prometheus remote_write via YACE exporter
- In-app metrics exported at `/metrics` (web+api) using prom-client
- Gate metrics: histogram `gate_classify_duration_ms` (buckets: 1, 5, 10, 25, 50, 100, 200, 500)

## Reporting cadence
- Weekly in ops sync
- Monthly to Founder + Legal + PM (HR-06 governance loop, per P-3 §7)
