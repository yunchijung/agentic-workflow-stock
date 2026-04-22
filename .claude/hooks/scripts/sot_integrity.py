"""
SOT Integrity Checker
Triggers: PostToolUse (Write|Edit) on state.yaml
Purpose: Validate SOT schema consistency after every write.
         Detects: missing fields, orphan tasks, circular dependencies, invalid states.
Exit: 0 = valid (always — does not block, only alerts)
"""

import sys
import json
import time
from pathlib import Path
from typing import Any

try:
    import yaml
except ImportError:
    # Fallback: try to parse as simplified YAML if PyYAML not available
    yaml = None

# Constants
PROJECT_ROOT = Path(__file__).resolve().parents[3]
SOT_FILE = PROJECT_ROOT / "state.yaml"
ALERT_LOG = PROJECT_ROOT / ".claude" / "runtime" / "sot_integrity_alerts.log"

VALID_WORKFLOW_PHASES = {"pending", "research", "planning", "implementation"}
VALID_WORKFLOW_STATUSES = {"pending", "active", "paused", "completed", "failed"}
VALID_TASK_STATUSES = {
    "pending", "in_progress", "review", "completed",
    "translating", "fully_done", "failed", "blocked"
}
VALID_AGENT_TYPES = {"sub-agent", "team", "swarm"}
VALID_VERIFICATION_METHODS = {"tdd", "review", "gate"}
REQUIRED_WORKFLOW_FIELDS = {"id", "name", "phase", "status", "language_mode", "schema_version"}


def _log_alert(level: str, message: str) -> None:
    """Write alert to log file."""
    try:
        ALERT_LOG.parent.mkdir(parents=True, exist_ok=True)
        timestamp = time.strftime("%Y-%m-%dT%H:%M:%S")
        with open(ALERT_LOG, "a", encoding="utf-8") as f:
            f.write(f"{timestamp} | {level} | {message}\n")
    except OSError:
        pass


def _parse_sot() -> dict[str, Any] | None:
    """Parse state.yaml and return dict or None on failure."""
    if not SOT_FILE.exists():
        return None

    content = SOT_FILE.read_text(encoding="utf-8")

    if yaml is not None:
        try:
            return yaml.safe_load(content)
        except yaml.YAMLError as e:
            _log_alert("CRITICAL", f"YAML parse error: {e}")
            return None
    else:
        # Minimal fallback — just check it's not empty/corrupted
        if len(content.strip()) < 10:
            _log_alert("CRITICAL", "state.yaml appears empty or corrupted")
            return None
        return {"_fallback": True}


def _validate_workflow(data: dict) -> list[str]:
    """Validate workflow section."""
    errors = []
    workflow = data.get("workflow", {})

    if not workflow:
        errors.append("Missing 'workflow' section")
        return errors

    for field in REQUIRED_WORKFLOW_FIELDS:
        if field not in workflow:
            errors.append(f"Missing workflow field: {field}")

    if workflow.get("phase") and workflow["phase"] not in VALID_WORKFLOW_PHASES:
        errors.append(f"Invalid workflow.phase: {workflow['phase']}")

    if workflow.get("status") and workflow["status"] not in VALID_WORKFLOW_STATUSES:
        errors.append(f"Invalid workflow.status: {workflow['status']}")

    return errors


def _validate_tasks(data: dict) -> list[str]:
    """Validate tasks section — statuses, dependencies, no cycles."""
    errors = []
    tasks = data.get("tasks", [])

    if not isinstance(tasks, list):
        errors.append("'tasks' must be a list")
        return errors

    task_ids = set()
    for i, task in enumerate(tasks):
        if not isinstance(task, dict):
            errors.append(f"Task[{i}] is not a dict")
            continue

        task_id = task.get("id", "")
        if not task_id:
            errors.append(f"Task[{i}] missing 'id'")
        elif task_id in task_ids:
            errors.append(f"Duplicate task id: {task_id}")
        task_ids.add(task_id)

        status = task.get("status", "")
        if status and status not in VALID_TASK_STATUSES:
            errors.append(f"Task {task_id}: invalid status '{status}'")

        # Check dependencies reference existing tasks
        depends_on = task.get("depends_on", [])
        if isinstance(depends_on, list):
            for dep in depends_on:
                if dep and dep not in task_ids and dep not in [t.get("id") for t in tasks]:
                    errors.append(f"Task {task_id}: dependency '{dep}' not found")

    # Cycle detection (simple DFS)
    if len(tasks) > 1:
        graph = {}
        for task in tasks:
            tid = task.get("id", "")
            graph[tid] = task.get("depends_on", []) or []

        visited = set()
        rec_stack = set()

        def _has_cycle(node: str) -> bool:
            visited.add(node)
            rec_stack.add(node)
            for neighbor in graph.get(node, []):
                if neighbor not in visited:
                    if _has_cycle(neighbor):
                        return True
                elif neighbor in rec_stack:
                    return True
            rec_stack.discard(node)
            return False

        for node in graph:
            if node not in visited:
                if _has_cycle(node):
                    errors.append("CRITICAL: Circular dependency detected in task graph")
                    break

    return errors


def main() -> int:
    """Main validation logic. Always returns 0 (advisory, not blocking)."""
    data = _parse_sot()

    if data is None:
        _log_alert("CRITICAL", "Could not parse state.yaml")
        print("WARNING: state.yaml could not be parsed. Orchestrator must investigate.",
              file=sys.stderr)
        return 0  # Advisory — don't block

    if data.get("_fallback"):
        # PyYAML not available — skip detailed validation
        _log_alert("INFO", "PyYAML not available — basic check only (file exists and non-empty)")
        return 0

    all_errors = []
    all_errors.extend(_validate_workflow(data))
    all_errors.extend(_validate_tasks(data))

    if all_errors:
        for err in all_errors:
            _log_alert("ERROR", err)
        error_summary = "; ".join(all_errors[:5])  # First 5 errors
        print(f"SOT INTEGRITY WARNING: {error_summary}", file=sys.stderr)
    else:
        _log_alert("INFO", "SOT integrity check passed")

    return 0  # Always allow — Orchestrator must fix issues


if __name__ == "__main__":
    sys.exit(main())
