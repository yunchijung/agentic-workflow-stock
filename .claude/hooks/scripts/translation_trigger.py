"""
Translation Trigger (Advisory)
Triggers: PostToolUse (Write) on outputs/**/*-en.md
Purpose: Signal to Orchestrator that an English output exists and may need translation.
         Advisory only — actual translation spawned by Orchestrator (see §23).
Exit: 0 always (advisory signal via stderr)
"""

import sys
import json
import time
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[3]
TRIGGER_LOG = PROJECT_ROOT / ".claude" / "runtime" / "translation_triggers.log"


def _log(file_path: str) -> None:
    """Log translation trigger event."""
    try:
        TRIGGER_LOG.parent.mkdir(parents=True, exist_ok=True)
        timestamp = time.strftime("%Y-%m-%dT%H:%M:%S")
        with open(TRIGGER_LOG, "a", encoding="utf-8") as f:
            f.write(f"{timestamp} | TRIGGER | {file_path}\n")
    except OSError:
        pass


def main() -> int:
    """Main hook logic. Always returns 0 (advisory signal)."""
    try:
        tool_input = json.loads(sys.stdin.read()) if not sys.stdin.isatty() else {}
    except (json.JSONDecodeError, EOFError):
        tool_input = {}

    file_path = tool_input.get("file_path", "")

    # Only signal for English output files
    if not file_path.endswith("-en.md"):
        return 0

    # Check it's in outputs/ directory
    if "outputs/" not in file_path and "outputs\\" not in file_path:
        return 0

    _log(file_path)

    # Advisory signal to Orchestrator
    print(
        f"TRANSLATION SIGNAL: English output created at '{Path(file_path).name}'. "
        f"Orchestrator should spawn @translator for Korean pair after quality gates pass.",
        file=sys.stderr,
    )

    return 0  # Advisory — Orchestrator drives actual translation


if __name__ == "__main__":
    sys.exit(main())
