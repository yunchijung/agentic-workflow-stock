# Code Quality Guide

> Evaluation criteria for all code produced in AgenticWorkflow infrastructure.
> Verification Team uses these criteria for L2 adversarial review.

---

## 1. Quality Scoring (0-100)

| Score Range | Grade | Action |
|-------------|-------|--------|
| 90-100 | Excellent | Pass immediately |
| 80-89 | Good | Pass with minor notes |
| 70-79 | Acceptable | Pass IF improvements noted for next iteration |
| 60-69 | Needs Work | FAIL — actionable feedback, retry required |
| 0-59 | Unacceptable | FAIL — fundamental rework required |

## 2. Phase-Specific Thresholds

| Phase | Minimum Score | Rationale |
|-------|--------------|-----------|
| Research | ≥ 85 | Claims must be well-sourced and cross-validated |
| Planning | ≥ 80 | Steps must be clear and independently verifiable |
| Implementation | ≥ 90 | Code errors compound; higher bar prevents technical debt |
| Translation | ≥ 80 | Verified against T1-T9 + glossary objective check |

## 3. Code Quality Dimensions

### 3.1 Correctness
- Does it do what it claims?
- Are edge cases handled?
- Does it pass its own tests?
- No silent failures or swallowed exceptions

### 3.2 Clarity
- Can a new developer understand it in < 2 minutes?
- Names are self-documenting (no abbreviations without context)
- Logic flow is linear (minimal nesting)
- Comments explain WHY, not WHAT

### 3.3 Consistency
- Follows code-convention.md strictly
- Naming patterns match existing codebase
- Error handling pattern is uniform
- File structure matches established patterns

### 3.4 Coupling
- Functions have single responsibility
- Modules have clear boundaries
- Dependencies are explicit (no hidden globals)
- Changes don't ripple unpredictably

### 3.5 Completeness
- All acceptance criteria met
- Tests cover happy path + failure paths
- Documentation updated if interface changed
- No TODO/FIXME left without justification

## 4. "Beautiful Code" Criteria

Code is considered beautiful when it achieves:
1. **Readable** — reads like well-written prose
2. **Minimal** — no unnecessary lines, no dead code
3. **Intentional** — every decision has a clear reason
4. **Robust** — handles errors gracefully without cluttering happy path
5. **Testable** — can be tested without complex setup

## 5. Anti-Patterns to Reject

- God functions (> 50 lines)
- Deep nesting (> 3 levels)
- Magic numbers/strings without constants
- Copy-pasted code (DRY violation)
- Catch-all exception handlers (except at boundaries)
- Mutable global state
- Implicit dependencies between modules
- Tests that test implementation details (not behavior)

## 6. Review Checklist (L2 Adversarial)

```
[ ] Does it pass all automated tests? (L1)
[ ] Does it follow code-convention.md? (Style)
[ ] Is the logic correct for all cases? (Correctness)
[ ] Can I understand it without the author explaining? (Clarity)
[ ] Would a change here break something unexpected? (Coupling)
[ ] Are all requirements met with nothing extra? (Completeness)
[ ] Would I be confident deploying this? (Robustness)
```
