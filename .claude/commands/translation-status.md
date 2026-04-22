# /translation-status

Display the Korean translation pipeline status.

## Usage

```
/translation-status [--pending | --failed | --glossary]
```

## Behavior

Read `state.yaml` and present translation pipeline information:

1. **Translation Summary**
   - Total tasks requiring translation
   - Completed pairs (en + ko verified)
   - Pending translations (English done, Korean not started)
   - In-progress translations
   - Failed translations (with failure reasons)

2. **Per-Task Detail**
   - Task ID | English output | Korean output | Status | Quality score
   - For failed: specific T1-T9 criteria that failed

3. **Glossary Coverage**
   - Total terms in glossary.yaml
   - Recently added terms
   - Terms used most frequently across translations

## Flags

- `--pending`: Show only tasks awaiting translation
- `--failed`: Show only failed translations with T1-T9 failure details
- `--glossary`: Show glossary.yaml statistics and recent additions

## Output Language

Dashboard in **Korean** (user-facing). Technical terms and task IDs in English.
