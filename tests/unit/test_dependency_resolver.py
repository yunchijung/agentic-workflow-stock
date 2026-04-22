"""Tests for dependency resolver — deterministic DAG validation.

This is a HALLUCINATION PREVENTION mechanism.
Dependency resolution is enforced by Python code, not LLM judgment.
"""
import pytest
from pathlib import Path

import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tests" / "lib"))

from dependency_resolver import DependencyResolver, CyclicDependencyError, UnmetDependencyError


class TestDependencyResolution:
    """Test task dependency resolution logic."""

    def test_no_dependencies_ready(self):
        """Tasks with no dependencies are immediately ready."""
        tasks = [
            {"id": "R-1", "status": "pending", "depends_on": []},
            {"id": "R-2", "status": "pending", "depends_on": []},
        ]
        resolver = DependencyResolver(tasks)
        ready = resolver.get_ready_tasks()
        assert set(ready) == {"R-1", "R-2"}

    def test_unmet_dependencies_not_ready(self):
        """Tasks with unmet dependencies are not ready."""
        tasks = [
            {"id": "R-1", "status": "pending", "depends_on": []},
            {"id": "P-1", "status": "pending", "depends_on": ["R-1", "R-2"]},
            {"id": "R-2", "status": "pending", "depends_on": []},
        ]
        resolver = DependencyResolver(tasks)
        ready = resolver.get_ready_tasks()
        assert "P-1" not in ready
        assert "R-1" in ready
        assert "R-2" in ready

    def test_fully_done_dependencies_unlock_next(self):
        """Tasks become ready when ALL dependencies are fully_done."""
        tasks = [
            {"id": "R-1", "status": "fully_done", "depends_on": []},
            {"id": "R-2", "status": "fully_done", "depends_on": []},
            {"id": "R-3", "status": "fully_done", "depends_on": []},
            {"id": "P-1", "status": "pending", "depends_on": ["R-1", "R-2", "R-3"]},
        ]
        resolver = DependencyResolver(tasks)
        ready = resolver.get_ready_tasks()
        assert "P-1" in ready

    def test_partial_dependencies_not_ready(self):
        """Task not ready if only some dependencies are done."""
        tasks = [
            {"id": "R-1", "status": "fully_done", "depends_on": []},
            {"id": "R-2", "status": "in_progress", "depends_on": []},
            {"id": "P-1", "status": "pending", "depends_on": ["R-1", "R-2"]},
        ]
        resolver = DependencyResolver(tasks)
        ready = resolver.get_ready_tasks()
        assert "P-1" not in ready

    def test_cyclic_dependency_detected(self):
        """Circular dependencies raise CyclicDependencyError."""
        tasks = [
            {"id": "A", "status": "pending", "depends_on": ["C"]},
            {"id": "B", "status": "pending", "depends_on": ["A"]},
            {"id": "C", "status": "pending", "depends_on": ["B"]},
        ]
        with pytest.raises(CyclicDependencyError):
            DependencyResolver(tasks)

    def test_self_dependency_detected(self):
        """Task depending on itself raises error."""
        tasks = [
            {"id": "A", "status": "pending", "depends_on": ["A"]},
        ]
        with pytest.raises(CyclicDependencyError):
            DependencyResolver(tasks)


class TestCanStart:
    """Test the can_start method for individual tasks."""

    def test_can_start_no_deps(self):
        """Task with no deps and pending status can start."""
        tasks = [{"id": "R-1", "status": "pending", "depends_on": []}]
        resolver = DependencyResolver(tasks)
        assert resolver.can_start("R-1") is True

    def test_cannot_start_deps_incomplete(self):
        """Task cannot start if dependencies not fully_done."""
        tasks = [
            {"id": "R-1", "status": "in_progress", "depends_on": []},
            {"id": "P-1", "status": "pending", "depends_on": ["R-1"]},
        ]
        resolver = DependencyResolver(tasks)
        assert resolver.can_start("P-1") is False

    def test_cannot_start_already_running(self):
        """Task already in_progress cannot start again."""
        tasks = [{"id": "R-1", "status": "in_progress", "depends_on": []}]
        resolver = DependencyResolver(tasks)
        assert resolver.can_start("R-1") is False

    def test_enforce_start_raises_on_unmet(self):
        """enforce_start raises UnmetDependencyError if deps not met."""
        tasks = [
            {"id": "R-1", "status": "pending", "depends_on": []},
            {"id": "P-1", "status": "pending", "depends_on": ["R-1"]},
        ]
        resolver = DependencyResolver(tasks)
        with pytest.raises(UnmetDependencyError):
            resolver.enforce_start("P-1")
