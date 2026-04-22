# /workflow-recover

Recover workflow from failure, session interruption, or context loss.

## Usage

```
/workflow-recover [--latest | --checkpoint=ID | --from-phase=PHASE]
```

## Behavior

1. **Load** checkpoint (specified or latest from state.yaml checkpoints[])
2. **Validate** SOT integrity against checkpoint data
3. **Identify** task states:
   - `fully_done` → keep (verified complete)
   - `completed` → verify translation exists, else re-translate
   - `in_progress` at crash time → mark as `pending` (must re-execute)
   - `failed` → apply fallback cascade
4. **Check** Context Preservation (RLM pattern):
   - If `[CONTEXT RECOVERY]` signal present → read indicated files
   - Restore working knowledge from Knowledge Archive
5. **Resume** from last verified-complete state
6. **Report** recovery status and next actions to user

## Flags

- `--latest`: Use most recent checkpoint (default)
- `--checkpoint=ID`: Use specific checkpoint by timestamp
- `--from-phase=PHASE`: Restart entire phase (research/planning/implementation)

## Safety

- NEVER assumes interrupted tasks completed successfully
- Always re-verifies from last VERIFIED checkpoint
- Preserves RLM continuity through recovery
- state.yaml.bak available as fallback if SOT corrupted

## Recovery Protocol

```
1. Read state.yaml (or state.yaml.bak if corrupted)
2. Find latest checkpoint with recoverable=true
3. Compare current task states vs checkpoint
4. Reset in_progress tasks to pending
5. Clear orphaned .sot-write-lock if exists (check age > 300s)
6. Spawn Orchestrator to resume from recovery point
7. Orchestrator re-validates completed tasks if needed
8. Report recovery summary to user (Korean)
```
