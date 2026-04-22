"""
Dependency Resolver — Deterministic DAG validation and task readiness.

HALLUCINATION PREVENTION: This module ensures task dependencies are
resolved correctly. No LLM judgment involved. Only tasks whose ALL
dependencies have reached 'fully_done' status can be started.

Also detects cyclic dependencies at initialization time.
"""

from typing import List, Dict, Set


class CyclicDependencyError(Exception):
    """Raised when a cyclic dependency is detected in the task graph."""

    def __init__(self, cycle_info: str = ""):
        super().__init__(
            f"Cyclic dependency detected in task graph. "
            f"This violates the DAG (Directed Acyclic Graph) requirement. "
            f"{cycle_info}"
        )


class UnmetDependencyError(Exception):
    """Raised when attempting to start a task with unmet dependencies."""

    def __init__(self, task_id: str, unmet: List[str]):
        self.task_id = task_id
        self.unmet = unmet
        super().__init__(
            f"Cannot start task '{task_id}': dependencies not fully_done: {unmet}"
        )


# States that count as "dependency satisfied"
SATISFIED_STATES: Set[str] = {"fully_done"}

# States that allow a task to be started
STARTABLE_STATES: Set[str] = {"pending"}


class DependencyResolver:
    """Deterministic dependency resolution for task graphs.

    Validates DAG structure at initialization (no cycles permitted).
    Provides methods to check which tasks are ready to execute.
    """

    def __init__(self, tasks: List[Dict]):
        """Initialize with task list. Validates DAG (detects cycles).

        Args:
            tasks: List of task dicts with 'id', 'status', 'depends_on' fields

        Raises:
            CyclicDependencyError: If circular dependencies detected
        """
        self._tasks: Dict[str, Dict] = {}
        self._graph: Dict[str, List[str]] = {}

        for task in tasks:
            task_id = task.get("id", "")
            self._tasks[task_id] = task
            self._graph[task_id] = task.get("depends_on", []) or []

        self._validate_no_cycles()

    def _validate_no_cycles(self) -> None:
        """Detect cycles using DFS. Raises CyclicDependencyError if found."""
        visited: Set[str] = set()
        rec_stack: Set[str] = set()

        def _dfs(node: str) -> bool:
            visited.add(node)
            rec_stack.add(node)

            for neighbor in self._graph.get(node, []):
                if neighbor not in visited:
                    if _dfs(neighbor):
                        return True
                elif neighbor in rec_stack:
                    return True

            rec_stack.discard(node)
            return False

        for node in self._graph:
            if node not in visited:
                if _dfs(node):
                    raise CyclicDependencyError(
                        f"Cycle involves node '{node}' or its dependencies"
                    )

    def get_ready_tasks(self) -> List[str]:
        """Get list of task IDs that are ready to start.

        A task is ready when:
        1. Its status is 'pending' (startable)
        2. ALL its dependencies have status 'fully_done'

        Returns:
            List of task IDs ready for execution
        """
        ready = []
        for task_id, task in self._tasks.items():
            if task.get("status") not in STARTABLE_STATES:
                continue

            deps = self._graph.get(task_id, [])
            if not deps:
                ready.append(task_id)
                continue

            all_deps_satisfied = all(
                self._tasks.get(dep, {}).get("status") in SATISFIED_STATES
                for dep in deps
            )
            if all_deps_satisfied:
                ready.append(task_id)

        return ready

    def can_start(self, task_id: str) -> bool:
        """Check if a specific task can be started.

        Args:
            task_id: The task to check

        Returns:
            True if task is pending and all dependencies satisfied
        """
        task = self._tasks.get(task_id)
        if not task:
            return False

        if task.get("status") not in STARTABLE_STATES:
            return False

        deps = self._graph.get(task_id, [])
        return all(
            self._tasks.get(dep, {}).get("status") in SATISFIED_STATES
            for dep in deps
        )

    def enforce_start(self, task_id: str) -> None:
        """Enforce that a task can be started. Raise if not.

        Args:
            task_id: The task attempting to start

        Raises:
            UnmetDependencyError: If dependencies not satisfied
        """
        task = self._tasks.get(task_id)
        if not task:
            raise UnmetDependencyError(task_id, [f"Task '{task_id}' not found"])

        deps = self._graph.get(task_id, [])
        unmet = [
            dep for dep in deps
            if self._tasks.get(dep, {}).get("status") not in SATISFIED_STATES
        ]

        if unmet:
            raise UnmetDependencyError(task_id, unmet)

        if task.get("status") not in STARTABLE_STATES:
            raise UnmetDependencyError(
                task_id, [f"Task status is '{task.get('status')}', not pending"]
            )
