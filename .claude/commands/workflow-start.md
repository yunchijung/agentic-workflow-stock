# /workflow-start

Initialize and execute a workflow through the AgenticWorkflow execution engine.

## Usage

```
/workflow-start [path-to-workflow.md] [mode]
```

**Modes:**
- `full` — Execute all phases automatically (R→P→I) with quality gates
- `phase` — Pause for user review between phases
- `dry-run` — Decompose and show execution plan without executing

## Behavior

1. **Validate** workflow.md structure (must contain R→P→I stages)
2. **Check** existing state.yaml:
   - If exists with incomplete workflow → offer resume from checkpoint
   - If exists with completed workflow → offer fresh start
   - If blank/new → initialize fresh
3. **Initialize** runtime environment:
   - Create `.claude/runtime/` directory if needed
   - Initialize heartbeat directory
   - Set `.gitignore` in runtime (never commit transient files)
4. **Spawn** Orchestrator agent (using `.claude/agents/orchestrator.md`)
5. **Orchestrator** decomposes workflow → populates state.yaml → begins execution
6. **Report** progress via task list and `/workflow-status`

## Prerequisites

- `state.yaml` must exist (even if blank)
- `.claude/agents/orchestrator.md` must exist
- All hook scripts must be registered in settings.json

## Safety

- Validates DNA inheritance before starting
- Creates initial checkpoint immediately after decomposition
- Will not overwrite in-progress workflow without user confirmation
- All execution in English; Korean translation pairs produced per phase

## Example

```
/workflow-start prompt/workflow-coding.md full
```
