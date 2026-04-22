# Portfolio Product — Sprint 0 Scaffolding

Korean retail investor portfolio consolidator. Product code lives under
`src/portfolio/` and `apps/` within the AgenticWorkflow framework repo.
This file is the **product root README** (the framework-level `README.md`
at repo root is AgenticWorkflow's own).

> **Status**: Sprint 0 foundation shipped by workflow step I-1.
> Customer-facing surfaces are feature-flagged OFF. HR-dependent items
> deferred — see `outputs/implementation/output-impl-I1-en.md` §10.

## Quickstart

```bash
pnpm install                 # monorepo deps — REQUIRED Sprint 0 Day 1 (generates pnpm-lock.yaml)
git add pnpm-lock.yaml       # commit lockfile — CI uses --frozen-lockfile
pnpm lint                    # incl. no-raw-money-math custom rule (now also catches member expr, compound assign, ++/--)
pnpm typecheck               # strict TS
pnpm test                    # Jest — tests/portfolio/**
pnpm build                   # tsc per workspace
```

> **Sprint 0 Day 1 MANDATORY**: run `pnpm install` once and commit the generated
> `pnpm-lock.yaml`. CI uses `pnpm install --frozen-lockfile` and will **fail loudly**
> at the install step if the lockfile is missing or out of sync — no silent drift.

## Product code layout

```
apps/
  web/        # Next.js 15 — web client (Sprint 0: shell)
  api/        # NestJS 11 — backend API (Sprint 0: shell)
packages/
  shared/     # Feature Registry schema + shared DTOs
src/portfolio/
  feature-registry/   # Runtime registry + validator (flagship TDD module)
  gate/               # Prescriptive-Advice Gate Stage 1 (regex)
  money/              # Decimal money-math wrapper
  db/migrations/      # SQL migrations (001 = PIPA consent ledger)
tests/portfolio/      # Mirrors src/portfolio/ structure
```

## Engineering invariants (do not break)

1. **No raw money math** — use `Money` from
   `src/portfolio/money/decimal.ts`. ESLint rule `no-raw-money-math`
   fails CI otherwise.
2. **TDD is hook-enforced** — `.claude/hooks/scripts/tdd_enforcer.py`
   blocks `src/` writes without a corresponding test file.
3. **Feature Registry is the extension point** — new user-visible
   capabilities = new registry entries, not dashboard code edits.
4. **Prescriptive-Advice Gate Stage 1 runs always**; Stage 2 (LLM)
   lands when HR-01 resolves.
5. **English-only source** — identifiers, comments, docstrings, tests.

## Next step

The I-2 team continues from the handoff document:
`outputs/implementation/output-impl-I1-en.md`.
