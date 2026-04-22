"""
CCP (Code Change Protocol) Enforcer (Advisory)
Triggers: PreToolUse (Write|Edit) on source code files
Purpose: Remind agents to apply CCP (Intent → Impact → Design) before code changes.
         Advisory only — logs warning, does not block.
Exit: 0 always (advisory)
"""

import sys
import json
import time
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[3]
CCP_LOG = PROJECT_ROOT / ".claude" / "runtime" / "ccp_enforcement.log"

# File extensions that trigger CCP reminder
CODE_EXTENSIONS = {".py", ".ts", ".js", ".yaml", ".yml", ".json"}

# Paths exempt from CCP (transient/runtime files)
EXEMPT_PATHS = {
    ".claude/runtime/",
    "outputs/",
    "tests/",
    "state.yaml.bak",
}


def _log(message: str) -> None:
    """Write to CCP log."""
    try:
        CCP_LOG.parent.mkdir(parents=True, exist_ok=True)
        timestamp = time.strftime("%Y-%m-%dT%H:%M:%S")
        with open(CCP_LOG, "a", encoding="utf-8") as f:
            f.write(f"{timestamp} | {message}\n")
    except OSError:
        pass


def _is_exempt(file_path: str) -> bool:
    """Check if file is exempt from CCP enforcement."""
    for exempt in EXEMPT_PATHS:
        if exempt in file_path:
            return True
    return False


def main() -> int:
    """Main hook logic. Always returns 0 (advisory)."""
    try:
        tool_input = json.loads(sys.stdin.read()) if not sys.stdin.isatty() else {}
    except (json.JSONDecodeError, EOFError):
        tool_input = {}

    file_path = tool_input.get("file_path", "")
    if not file_path:
        return 0

    # Check if this is a code file
    suffix = Path(file_path).suffix
    if suffix not in CODE_EXTENSIONS:
        return 0

    # Check if exempt
    if _is_exempt(file_path):
        return 0

    _log(f"CCP check: {file_path}")

    # Advisory reminder (shown to agent)
    print(
        f"CCP REMINDER: Before modifying '{Path(file_path).name}', ensure you have performed:\n"
        f"  1. Intent: What exactly are you changing and why?\n"
        f"  2. Impact: What depends on this? What ripple effects?\n"
        f"  3. Design: What is the change order? What else must update?\n"
        f"This is advisory — proceed if CCP was already considered.",
        file=sys.stderr,
    )

    return 0  # Advisory — never blocks


if __name__ == "__main__":
    sys.exit(main())
