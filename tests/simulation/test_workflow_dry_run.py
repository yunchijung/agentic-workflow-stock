"""Dry-Run Workflow Simulation — tests full 10-step state transition without agents.

Simulates the entire workflow execution lifecycle:
R-1,R-2,R-3 (parallel) → P-1 → P-2 → P-3 → I-1 → I-2 → I-3 → I-4
Each step: pending → in_progress → review → completed → translating → fully_done
"""
import pytest
from pathlib import Path

import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "lib"))

from task_state_machine import TaskStateMachine, InvalidTransitionError
from dependency_resolver import DependencyResolver


# Full workflow task definitions (mirrors state.yaml)
WORKFLOW_TASKS = [
    {"id": "R-1", "status": "pending", "depends_on": []},
    {"id": "R-2", "status": "pending", "depends_on": []},
    {"id": "R-3", "status": "pending", "depends_on": []},
    {"id": "P-1", "status": "pending", "depends_on": ["R-1", "R-2", "R-3"]},
    {"id": "P-2", "status": "pending", "depends_on": ["P-1"]},
    {"id": "P-3", "status": "pending", "depends_on": ["R-2", "P-1"]},
    {"id": "I-1", "status": "pending", "depends_on": ["P-1", "P-2", "P-3"]},
    {"id": "I-2", "status": "pending", "depends_on": ["I-1"]},
    {"id": "I-3", "status": "pending", "depends_on": ["I-1", "I-2"]},
    {"id": "I-4", "status": "pending", "depends_on": ["I-1", "I-2", "I-3"]},
]

FULL_LIFECYCLE = ["pending", "in_progress", "review", "completed", "translating", "fully_done"]


class TestDryRunSimulation:
    """Simulate full workflow execution via state transitions only."""

    def test_initial_state_only_research_ready(self):
        """At start, only R-1, R-2, R-3 are ready (no dependencies)."""
        resolver = DependencyResolver(WORKFLOW_TASKS)
        ready = resolver.get_ready_tasks()
        assert set(ready) == {"R-1", "R-2", "R-3"}
        assert "P-1" not in ready

    def test_full_workflow_simulation(self):
        """Simulate executing ALL 10 steps through full lifecycle."""
        sm = TaskStateMachine()
        tasks = {t["id"]: dict(t) for t in WORKFLOW_TASKS}

        # Execution order respecting dependencies
        execution_order = ["R-1", "R-2", "R-3", "P-1", "P-2", "P-3", "I-1", "I-2", "I-3", "I-4"]

        for task_id in execution_order:
            # Verify dependencies are met before starting
            task_list = list(tasks.values())
            resolver = DependencyResolver(task_list)
            assert resolver.can_start(task_id), \
                f"Task {task_id} should be startable but isn't. " \
                f"Deps: {tasks[task_id]['depends_on']}"

            # Run through full lifecycle
            current_status = "pending"
            for next_status in FULL_LIFECYCLE[1:]:  # Skip "pending" (already there)
                sm.enforce_transition(task_id, current_status, next_status)
                tasks[task_id]["status"] = next_status
                current_status = next_status

            assert tasks[task_id]["status"] == "fully_done"

        # All tasks should be fully_done
        for task_id, task in tasks.items():
            assert task["status"] == "fully_done", f"Task {task_id} not fully_done"

    def test_cannot_skip_phases(self):
        """Cannot start planning tasks before research is done."""
        sm = TaskStateMachine()
        tasks = {t["id"]: dict(t) for t in WORKFLOW_TASKS}

        # Try to start P-1 without completing R-1, R-2, R-3
        resolver = DependencyResolver(list(tasks.values()))
        assert resolver.can_start("P-1") is False

    def test_failed_task_blocks_dependents(self):
        """If R-1 fails, P-1 cannot start even if R-2,R-3 done."""
        tasks = [
            {"id": "R-1", "status": "failed", "depends_on": []},
            {"id": "R-2", "status": "fully_done", "depends_on": []},
            {"id": "R-3", "status": "fully_done", "depends_on": []},
            {"id": "P-1", "status": "pending", "depends_on": ["R-1", "R-2", "R-3"]},
        ]
        resolver = DependencyResolver(tasks)
        assert resolver.can_start("P-1") is False

    def test_retry_after_failure(self):
        """Failed task can retry: failed → in_progress → review → completed..."""
        sm = TaskStateMachine()
        sm.enforce_transition("R-1", "in_progress", "failed")
        sm.enforce_transition("R-1", "failed", "in_progress")  # Retry
        sm.enforce_transition("R-1", "in_progress", "review")
        sm.enforce_transition("R-1", "review", "completed")
        # Should not raise — valid retry path


class TestFallbackSimulation:
    """Simulate fallback cascade behavior."""

    def test_max_retries_tracked(self):
        """After 3 failures, task should escalate (not infinite loop)."""
        sm = TaskStateMachine()
        attempts = 0
        max_retries = 3
        status = "in_progress"

        for _ in range(max_retries):
            sm.enforce_transition("R-1", status, "failed")
            attempts += 1
            status = "failed"
            sm.enforce_transition("R-1", "failed", "in_progress")
            status = "in_progress"

        assert attempts == max_retries
        # After max retries, system should escalate (not retry again)
        # This is enforced by Orchestrator logic reading attempts count from SOT
