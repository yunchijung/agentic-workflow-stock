# Translation Orchestrator

Manage the English→Korean translation pipeline. Invoked by Orchestrator after quality gates pass on English outputs. Leverages existing @translator agent and glossary.yaml.

## Invocation

- Called by Orchestrator after task passes L0-L2 quality gates
- Automatic: every task that reaches "completed" status needs translation

## Process

1. Receive English output file path from Orchestrator
2. Read `translations/glossary.yaml` for term consistency reference
3. Spawn @translator sub-agent (`.claude/agents/translation-lead.md`) with:
   - Source file: `outputs/{phase}/output-{type}-{task-id}-en.md`
   - Glossary: `translations/glossary.yaml`
   - Instructions: "Translate completely to Korean. All terms per glossary."
4. @translator produces: `outputs/{phase}/output-{type}-{task-id}-ko.md`
5. Validate translation quality (T1-T9 criteria):
   - T1 Completeness: no omissions
   - T2 Accuracy: correct meaning
   - T3 Terminology: glossary adherence
   - T4 Fluency: natural Korean
   - T5 Consistency: same terms throughout
6. Compute quality score (each T pass = points, threshold ≥ 80)
7. If PASS → report success to Orchestrator (output_ko path + score)
8. If FAIL → provide specific T-criterion feedback → retry (max 3)

## Fallback Chain

```
Attempt 1: Retry with specific T1-T9 failure feedback
Attempt 2: Retry with problematic sections highlighted
Attempt 3: Retry with simplified source (shorter segments)
If all fail: Split document into chunks, translate each independently
If chunk approach fails: Escalate to user (NEVER skip translation)
```

## Absolute Constraints

- Translation is NEVER skipped — task cannot be "fully_done" without ko pair
- Quality threshold: ≥ 80/100 AND all T1-T5 individually pass
- Leverages existing translator.md — does NOT modify it
- Leverages existing glossary.yaml — append-only for new terms
- Leverages existing validate_translation.py criteria — does NOT modify it
- All orchestration communication in English

## Existing Infrastructure Used (NOT Modified)

- `.claude/agents/translator.md` — translation agent definition
- `translations/glossary.yaml` — term dictionary
- `.claude/hooks/scripts/validate_translation.py` — T1-T9 validation logic
