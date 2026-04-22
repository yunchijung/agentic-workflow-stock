"""Tests for task state machine — deterministic state transition validation.

This is a HALLUCINATION PREVENTION mechanism.
State transitions are enforced by Python code, not LLM judgment.
"""
import pytest
from pathlib import Path

import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tests" / "lib"))

# The state machine module (to be created alongside this test — TDD)
from task_state_machine import TaskStateMachine, InvalidTransitionError


class TestValidTransitions:
    """Test all valid state transitions."""

    def setup_method(self):
        self.sm = TaskStateMachine()

    def test_pending_to_in_progress(self):
        """Task can move from pending to in_progress."""
        assert self.sm.is_valid_transition("pending", "in_progress") is True

    def test_in_progress_to_review(self):
        """Task can move from in_progress to review."""
        assert self.sm.is_valid_transition("in_progress", "review") is True

    def test_review_to_completed(self):
        """Task can move from review to completed (gates passed)."""
        assert self.sm.is_valid_transition("review", "completed") is True

    def test_completed_to_translating(self):
        """Task can move from completed to translating."""
        assert self.sm.is_valid_transition("completed", "translating") is True

    def test_translating_to_fully_done(self):
        """Task can move from translating to fully_done."""
        assert self.sm.is_valid_transition("translating", "fully_done") is True

    def test_in_progress_to_failed(self):
        """Task can fail from in_progress."""
        assert self.sm.is_valid_transition("in_progress", "failed") is True

    def test_review_to_failed(self):
        """Task can fail from review (gates not passed)."""
        assert self.sm.is_valid_transition("review", "failed") is True

    def test_failed_to_in_progress(self):
        """Failed task can be retried (back to in_progress)."""
        assert self.sm.is_valid_transition("failed", "in_progress") is True

    def test_translating_to_failed(self):
        """Translation can fail."""
        assert self.sm.is_valid_transition("translating", "failed") is True

    def test_pending_to_blocked(self):
        """Task can be blocked from pending."""
        assert self.sm.is_valid_transition("pending", "blocked") is True

    def test_blocked_to_pending(self):
        """Blocked task can return to pending (dependency resolved)."""
        assert self.sm.is_valid_transition("blocked", "pending") is True


class TestInvalidTransitions:
    """Test that invalid transitions are blocked."""

    def setup_method(self):
        self.sm = TaskStateMachine()

    def test_pending_to_completed_blocked(self):
        """Cannot skip from pending directly to completed."""
        assert self.sm.is_valid_transition("pending", "completed") is False

    def test_pending_to_fully_done_blocked(self):
        """Cannot skip from pending to fully_done."""
        assert self.sm.is_valid_transition("pending", "fully_done") is False

    def test_in_progress_to_fully_done_blocked(self):
        """Cannot skip from in_progress to fully_done."""
        assert self.sm.is_valid_transition("in_progress", "fully_done") is False

    def test_completed_to_in_progress_blocked(self):
        """Cannot go backward from completed to in_progress."""
        assert self.sm.is_valid_transition("completed", "in_progress") is False

    def test_fully_done_to_anything_blocked(self):
        """fully_done is terminal — cannot transition to anything."""
        for state in ["pending", "in_progress", "review", "completed", "translating", "failed"]:
            assert self.sm.is_valid_transition("fully_done", state) is False

    def test_review_to_translating_blocked(self):
        """Cannot skip completed and go directly to translating."""
        assert self.sm.is_valid_transition("review", "translating") is False


class TestTransitionEnforcement:
    """Test the enforce_transition method raises on invalid transitions."""

    def setup_method(self):
        self.sm = TaskStateMachine()

    def test_valid_transition_succeeds(self):
        """Valid transition does not raise."""
        self.sm.enforce_transition("R-1", "pending", "in_progress")  # Should not raise

    def test_invalid_transition_raises(self):
        """Invalid transition raises InvalidTransitionError."""
        with pytest.raises(InvalidTransitionError):
            self.sm.enforce_transition("R-1", "pending", "fully_done")
