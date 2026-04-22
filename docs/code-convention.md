# Code Convention

> Authoritative coding standards for all AgenticWorkflow infrastructure code.
> Every agent, skill, hook, and test MUST comply.

---

## 1. Language

- **Internal logic** (agents, skills, hooks, verification scripts): **English**
- **User-facing output** (reports, alerts, questions): Korean
- **Variable/function/class names**: English, snake_case for Python
- **Comments**: English — concise, explain *why* not *what*

## 2. Python Style (Hooks & Scripts)

```
- Python 3.10+
- PEP 8 strict (4-space indent, 88-char line limit via black)
- Type hints on all function signatures
- Docstrings: Google style, English
- Imports: stdlib → third-party → local, each group alphabetized
- No wildcard imports (from x import *)
- Constants: UPPER_SNAKE_CASE
- Classes: PascalCase
- Functions/variables: snake_case
```

## 3. File Naming

```
Hooks:        snake_case.py           (e.g., sot_write_guard.py)
Agents:       kebab-case.md           (e.g., orchestrator.md, research-lead.md)
Skills:       kebab-case/ directory   (e.g., fork-manager/)
Commands:     kebab-case.md           (e.g., workflow-start.md)
Tests:        test_<module>.py        (e.g., test_sot_schema.py)
Outputs:      output-<type>-<id>-<lang>.md (e.g., output-research-001-en.md)
```

## 4. Agent Definition Structure

Every `.claude/agents/*.md` file follows:

```markdown
# <Agent Name>

<One-line role description>

## Language Directive
ALL work in ENGLISH (reasoning + outputs). No exceptions.

## Role
<Responsibilities — bullet list>

## Absolute Rules
<Inherited from Absolute Standards — numbered>

## Output Contract
<Where to write, format, naming convention>

## Quality Standard
<Phase-specific quality criteria>

## Boundaries
<What this agent must NEVER do>
```

## 5. Skill Definition Structure

Every `.claude/skills/<name>/SKILL.md` follows:

```markdown
# <Skill Name>

<Purpose — one paragraph>

## Invocation
<Trigger phrases>

## Process
<Numbered steps>

## Absolute Constraints (Inherited DNA)
<From Absolute Standards>

## Outputs
<What is produced, where, format>
```

## 6. Hook Script Structure

Every `.claude/hooks/scripts/<name>.py` follows:

```python
"""
<Hook Name>
Triggers: <event type> (<tool matcher>)
Purpose: <one line>
Exit: 0 = allow/pass, 2 = block with feedback
"""

import sys
import json
from pathlib import Path

# Constants
PROJECT_ROOT = Path(__file__).resolve().parents[3]

def main() -> int:
    """Main hook logic. Returns exit code."""
    # ... implementation ...
    return 0

if __name__ == "__main__":
    sys.exit(main())
```

## 7. Test Structure

```python
"""Tests for <module_name>."""
import pytest
from pathlib import Path

class TestClassName:
    """Test group description."""

    def test_specific_behavior(self):
        """What this test verifies."""
        # Arrange
        # Act
        # Assert
```

## 8. Error Handling

- Hooks: catch exceptions → log → return appropriate exit code (never crash silently)
- Agents: report errors in output file → signal failure to Orchestrator
- Never swallow exceptions without logging
- Always include context: what failed, why, what state was

## 9. SOT Interaction Rules

- Only Orchestrator writes to `state.yaml`
- All other code: READ-ONLY access to `state.yaml`
- Output files: write to `outputs/<phase>/` only
- Lock file: `.claude/runtime/.sot-write-lock` — Orchestrator only
