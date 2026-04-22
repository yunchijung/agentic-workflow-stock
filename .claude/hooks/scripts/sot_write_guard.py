"""
SOT Write Guard
Triggers: PreToolUse (Write|Edit) targeting state.yaml
Purpose: BLOCK any write to state.yaml unless .sot-write-lock exists.
         Enforces Absolute Standard #2 — single SOT writer (Orchestrator only).
Exit: 0 = ALLOW (lock present), 2 = BLOCK (no lock — unauthorized write)
"""

import sys
import json
import time
from pathlib import Path

# Constants
PROJECT_ROOT = Path(__file__).resolve().parents[3]
SOT_FILE = PROJECT_ROOT / "state.yaml"
LOCK_FILE = PROJECT_ROOT / ".claude" / "runtime" / ".sot-write-lock"
LOCK_MAX_AGE_SECONDS = 300  # Auto-expire orphaned locks after 5 minutes
AUDIT_LOG = PROJECT_ROOT / ".claude" / "runtime" / "sot_audit.log"


def _lock_is_valid() -> bool:
    """Check if a valid (non-expired) lock file exists."""
    if not LOCK_FILE.exists():
        return False

    try:
        lock_data = json.loads(LOCK_FILE.read_text(encoding="utf-8"))
        lock_time = float(lock_data.get("timestamp", 0))
        age = time.time() - lock_time

        if age > LOCK_MAX_AGE_SECONDS:
            # Lock expired — clean up orphaned lock
            LOCK_FILE.unlink(missing_ok=True)
            _audit("LOCK_EXPIRED", f"Orphaned lock removed (age: {age:.0f}s)")
            return False

        return True
    except (json.JSONDecodeError, ValueError, OSError):
        # Corrupted lock file — remove it
        LOCK_FILE.unlink(missing_ok=True)
        _audit("LOCK_CORRUPTED", "Corrupted lock file removed")
        return False


def _audit(event: str, detail: str) -> None:
    """Append to audit log."""
    try:
        AUDIT_LOG.parent.mkdir(parents=True, exist_ok=True)
        timestamp = time.strftime("%Y-%m-%dT%H:%M:%S")
        with open(AUDIT_LOG, "a", encoding="utf-8") as f:
            f.write(f"{timestamp} | {event} | {detail}\n")
    except OSError:
        pass  # Audit logging should never cause a failure


def _is_sot_target(tool_input: dict) -> bool:
    """Check if the tool is targeting state.yaml."""
    file_path = tool_input.get("file_path", "")
    return file_path.endswith("state.yaml") or "state.yaml" in file_path


def main() -> int:
    """Main hook logic."""
    try:
        tool_input = json.loads(sys.stdin.read()) if not sys.stdin.isatty() else {}
    except (json.JSONDecodeError, EOFError):
        tool_input = {}

    # Only guard state.yaml writes
    if not _is_sot_target(tool_input):
        return 0  # Not targeting SOT — allow

    if _lock_is_valid():
        _audit("WRITE_ALLOWED", "Lock present — Orchestrator write permitted")
        return 0  # Lock exists — Orchestrator has authority
    else:
        _audit("WRITE_BLOCKED", "No valid lock — unauthorized SOT write attempt blocked")
        print(
            "BLOCKED: state.yaml is protected by SOT Write Guard. "
            "Only the Orchestrator agent may write to state.yaml, "
            "and it must acquire .sot-write-lock first. "
            "Write your output to outputs/<phase>/output-<type>-<id>-en.md instead.",
            file=sys.stderr,
        )
        return 2  # BLOCK — no valid lock


if __name__ == "__main__":
    sys.exit(main())
