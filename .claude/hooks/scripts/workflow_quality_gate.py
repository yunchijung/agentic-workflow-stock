"""
Workflow Quality Gate
Triggers: PostToolUse (Write|Edit) when task status changes to "completed" or "fully_done"
Purpose: Verify all 4 quality layers passed before allowing task completion.
         Prevents any task from being marked done without L0+L1+L1.5+L2 verification.
Exit: 0 = ALLOW (all gates passed or not a completion event), 2 = BLOCK (gates not passed)
"""

import sys
import json
import time
from pathlib import Path
from typing import Any

try:
    import yaml
except ImportError:
    yaml = None

# Constants
PROJECT_ROOT = Path(__file__).resolve().parents[3]
SOT_FILE = PROJECT_ROOT / "state.yaml"
GATE_LOG = PROJECT_ROOT / ".claude" / "runtime" / "quality_gate.log"

# Statuses that require full verification before being set
GATED_STATUSES = {"completed", "fully_done"}

# Minimum quality scores per phase
QUALITY_THRESHOLDS = {
    "research": 85,
    "planning": 80,
    "implementation": 90,
    "translation": 80,
}


def _log(level: str, message: str) -> None:
    """Write to gate log."""
    try:
        GATE_LOG.parent.mkdir(parents=True, exist_ok=True)
        timestamp = time.strftime("%Y-%m-%dT%H:%M:%S")
        with open(GATE_LOG, "a", encoding="utf-8") as f:
            f.write(f"{timestamp} | {level} | {message}\n")
    except OSError:
        pass


def _parse_sot() -> dict[str, Any] | None:
    """Parse state.yaml."""
    if not SOT_FILE.exists():
        return None
    if yaml is None:
        return None  # Cannot validate without YAML parser

    try:
        return yaml.safe_load(SOT_FILE.read_text(encoding="utf-8"))
    except Exception:
        return None


def _check_task_gates(task: dict) -> list[str]:
    """Check if a task has all quality gates passed."""
    failures = []
    verification = task.get("verification", {})

    if not verification:
        failures.append("No verification data present")
        return failures

    # Check all 4 layers
    if not verification.get("l0_passed"):
        failures.append("L0 (Anti-Skip Guard) not passed")
    if not verification.get("l1_passed"):
        failures.append("L1 (Automated Checks) not passed")
    if not verification.get("l15_passed"):
        failures.append("L1.5 (pACS Self-Rating) not passed")
    if not verification.get("l2_passed"):
        failures.append("L2 (Adversarial Review) not passed")

    # Check quality score meets threshold
    quality_score = verification.get("quality_score")
    phase = task.get("phase", "implementation")
    threshold = QUALITY_THRESHOLDS.get(phase, 80)

    if quality_score is not None and quality_score < threshold:
        failures.append(
            f"Quality score {quality_score} below threshold {threshold} for {phase} phase"
        )

    return failures


def _is_completion_event(tool_input: dict) -> bool:
    """Detect if this write is setting a task to completed/fully_done status."""
    content = tool_input.get("content", "") or tool_input.get("new_string", "")
    for status in GATED_STATUSES:
        if f"status: \"{status}\"" in content or f"status: '{status}'" in content:
            return True
        if f'status: {status}' in content:
            return True
    return False


def main() -> int:
    """Main gate logic."""
    try:
        tool_input = json.loads(sys.stdin.read()) if not sys.stdin.isatty() else {}
    except (json.JSONDecodeError, EOFError):
        tool_input = {}

    file_path = tool_input.get("file_path", "")

    # Only gate state.yaml modifications that set completion status
    if "state.yaml" not in file_path:
        return 0  # Not SOT — not our concern

    if not _is_completion_event(tool_input):
        return 0  # Not a completion event — allow

    # Parse current SOT to check gates
    data = _parse_sot()
    if data is None:
        _log("WARNING", "Cannot parse SOT for gate check — allowing (Orchestrator must verify)")
        return 0  # Can't validate — trust Orchestrator

    # Find tasks being marked complete and check their gates
    tasks = data.get("tasks", [])
    ungated_tasks = []

    for task in tasks:
        status = task.get("status", "")
        if status in GATED_STATUSES:
            failures = _check_task_gates(task)
            if failures:
                ungated_tasks.append((task.get("id", "unknown"), failures))

    if ungated_tasks:
        messages = []
        for task_id, failures in ungated_tasks:
            messages.append(f"Task {task_id}: {'; '.join(failures)}")

        _log("BLOCKED", f"Completion blocked: {messages}")
        print(
            "QUALITY GATE BLOCKED: Cannot mark task(s) as completed. "
            "All 4 verification layers (L0, L1, L1.5, L2) must pass first.\n"
            + "\n".join(f"  - {m}" for m in messages),
            file=sys.stderr,
        )
        return 2  # BLOCK

    _log("PASSED", "Quality gate check passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
