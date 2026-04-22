# Workflow Executor

Execute a workflow.md file through the full AgenticWorkflow pipeline (Research → Planning → Implementation) with quality gates, English-first execution, and Korean translation pairs.

## Invocation

- "execute workflow", "run workflow", "start workflow execution"
- "implement workflow.md", "execute the plan"
- `/workflow-start`

## Process

1. Read and parse target workflow.md — validate R→P→I structure present
2. Initialize state.yaml (SOT) or resume from checkpoint if existing
3. Create `.claude/runtime/` environment (lock dir, heartbeat dir, gitignore)
4. Spawn Orchestrator agent (`.claude/agents/orchestrator.md`)
5. Orchestrator decomposes workflow into tasks with dependencies
6. Orchestrator applies Decision Matrix (sub-agent vs team vs swarm) per task — quality-based
7. Teams execute tasks in dependency order — ALL WORK IN ENGLISH
8. Quality gates (L0→L1→L1.5→L2) verified per task before completion
9. After each task passes gates → Orchestrator spawns @translator for Korean pair
10. Task marked "fully_done" only when BOTH en + ko outputs verified
11. Phase transitions enforced (Research must complete before Planning begins)
12. Final checkpoint + execution log produced

## Absolute Constraints (Inherited DNA)

- Quality over speed — ALWAYS. Never skip gates to finish faster.
- SOT single-writer — Only Orchestrator writes state.yaml (lock-enforced)
- English-first — All agent reasoning and outputs in English
- Korean pairs — Every output gets verified translation via @translator
- RLM preserved — Context Preservation System untouched
- Existing system intact — Zero modification to pre-existing files
- TDD mandatory — Tests before implementation code
- CCP mandatory — Intent → Impact → Design before code changes

## Outputs

- All task outputs in `outputs/{phase}/output-{type}-{id}-{en|ko}.md`
- Execution log: `outputs/execution-log.md`
- Updated `state.yaml` with full audit trail
- Checkpoint snapshots per phase transition

## Failure Handling

4-level fallback: Retry → Reassign → Decompose → User Escalation.
Translation failures: 3 retries → chunk approach → user escalation.
Never silently skip. Never lower quality standards.
