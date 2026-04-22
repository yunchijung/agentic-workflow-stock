"""
Task State Machine — Deterministic state transition enforcement.

HALLUCINATION PREVENTION: This module ensures task status transitions
follow a strict, predetermined graph. No LLM judgment involved.
Only valid transitions are permitted. Invalid transitions raise errors.

Valid state graph:
    pending → in_progress → review → completed → translating → fully_done
    pending → blocked → pending (unblock)
    in_progress → failed → in_progress (retry)
    review → failed → in_progress (retry)
    translating → failed → in_progress (retry via re-translate)
"""

from typing import Set, Dict


class InvalidTransitionError(Exception):
    """Raised when an invalid state transition is attempted."""

    def __init__(self, task_id: str, from_state: str, to_state: str):
        self.task_id = task_id
        self.from_state = from_state
        self.to_state = to_state
        super().__init__(
            f"Invalid transition for task '{task_id}': "
            f"'{from_state}' → '{to_state}' is not permitted. "
            f"Valid transitions from '{from_state}': {VALID_TRANSITIONS.get(from_state, set())}"
        )


# Exhaustive valid transition map — no other transitions are permitted
VALID_TRANSITIONS: Dict[str, Set[str]] = {
    "pending": {"in_progress", "blocked"},
    "in_progress": {"review", "failed"},
    "review": {"completed", "failed"},
    "completed": {"translating"},
    "translating": {"fully_done", "failed"},
    "fully_done": set(),  # Terminal state — no transitions out
    "failed": {"in_progress", "pending"},  # Retry or reset
    "blocked": {"pending"},  # Unblock when dependency resolves
}

ALL_STATES: Set[str] = set(VALID_TRANSITIONS.keys())


class TaskStateMachine:
    """Deterministic task state transition validator.

    This class provides Python-enforced state transition validation.
    It replaces LLM judgment with deterministic if/else logic,
    eliminating hallucination risk for state management.
    """

    def is_valid_transition(self, from_state: str, to_state: str) -> bool:
        """Check if a state transition is valid.

        Args:
            from_state: Current task status
            to_state: Proposed new status

        Returns:
            True if transition is valid, False otherwise
        """
        if from_state not in ALL_STATES:
            return False
        if to_state not in ALL_STATES:
            return False
        return to_state in VALID_TRANSITIONS.get(from_state, set())

    def enforce_transition(self, task_id: str, from_state: str, to_state: str) -> None:
        """Enforce a state transition — raise if invalid.

        Args:
            task_id: Task identifier (for error messages)
            from_state: Current task status
            to_state: Proposed new status

        Raises:
            InvalidTransitionError: If transition is not permitted
        """
        if not self.is_valid_transition(from_state, to_state):
            raise InvalidTransitionError(task_id, from_state, to_state)

    def get_valid_next_states(self, current_state: str) -> Set[str]:
        """Get all valid states reachable from current state.

        Args:
            current_state: Current task status

        Returns:
            Set of valid next states (empty if terminal or invalid)
        """
        return VALID_TRANSITIONS.get(current_state, set()).copy()
