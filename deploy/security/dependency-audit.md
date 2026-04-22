# Dependency Audit Policy (I-4 §G)

## Cadence
- **Every PR**: `pnpm audit --prod --audit-level=high` runs in the `security` CI job. High/critical blocks merge.
- **Weekly (Mondays 09:00 KST)**: scheduled `deploy/security/weekly-audit.yml` (not in this skeleton; to be generated from this policy) runs a full `pnpm audit --audit-level=moderate` + Snyk scan and posts a report to `#stockapp-security`.
- **Release tag**: manual SBOM generation via `syft` before every `vX.Y.Z` tag; SBOM stored as a GitHub Release artifact.

## Triage policy
| Severity  | Time-to-patch SLA | Who triages |
|-----------|-------------------|-------------|
| Critical  | 24h                | CTO + on-call |
| High      | 72h                | Platform lead |
| Moderate  | 14d                | Owning team |
| Low       | next scheduled release | Owning team |

## Supply-chain controls
- Lockfile (`pnpm-lock.yaml`) pinned; PR adding an un-pinned dep fails CI.
- Allow-list for post-install scripts; new packages with `postinstall` require CTO review.
- Provenance: for release tags, images signed with `cosign`; deployment workflow verifies signature before `ecs update-service`.
