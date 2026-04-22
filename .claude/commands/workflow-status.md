# /workflow-status

Display current workflow execution status dashboard.

## Usage

```
/workflow-status [--detail | --errors | --blocked | --translation]
```

## Behavior

Read `state.yaml` and present a formatted dashboard showing:

1. **Workflow Overview**
   - Current phase (Research / Planning / Implementation)
   - Overall progress (completed tasks / total tasks)
   - Status (active / paused / failed)

2. **Task Summary**
   - Tasks by status: pending / in_progress / review / completed / translating / fully_done / failed
   - Currently active agents and their assignments
   - Blocked tasks with dependency reasons

3. **Quality Gate Results**
   - Recent verification results (pass/fail per task)
   - Average quality scores per phase

4. **Translation Pipeline**
   - Pending translations
   - Completed translation pairs (en + ko)
   - Failed translations needing attention

5. **Errors & Fallbacks**
   - Recent errors with resolution status
   - Active fallback escalations
   - Tasks requiring user decision (Level 4)

## Flags

- `--detail`: Show full task descriptions and acceptance criteria
- `--errors`: Show only error/failure information
- `--blocked`: Show only blocked tasks with full dependency chain
- `--translation`: Show translation pipeline status only

## Output Language

Dashboard output is in **Korean** (user-facing), with task IDs and technical details in English.
