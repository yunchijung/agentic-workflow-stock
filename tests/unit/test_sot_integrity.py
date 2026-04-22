"""Tests for sot_integrity.py — SOT schema validation."""
import pytest
from pathlib import Path
from unittest.mock import patch
import tempfile

import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / ".claude" / "hooks" / "scripts"))


class TestWorkflowValidation:
    """Test workflow section validation."""

    def test_valid_workflow(self):
        """Valid workflow section passes."""
        from sot_integrity import _validate_workflow
        data = {
            "workflow": {
                "id": "wf-001",
                "name": "Test",
                "phase": "research",
                "status": "active",
                "language_mode": "english-first",
                "schema_version": "1.0.0"
            }
        }
        errors = _validate_workflow(data)
        assert errors == []

    def test_missing_workflow_section(self):
        """Missing workflow section detected."""
        from sot_integrity import _validate_workflow
        errors = _validate_workflow({})
        assert any("Missing 'workflow'" in e for e in errors)

    def test_invalid_phase(self):
        """Invalid phase value detected."""
        from sot_integrity import _validate_workflow
        data = {
            "workflow": {
                "id": "wf-001",
                "name": "Test",
                "phase": "invalid_phase",
                "status": "active",
                "language_mode": "english-first",
                "schema_version": "1.0.0"
            }
        }
        errors = _validate_workflow(data)
        assert any("Invalid workflow.phase" in e for e in errors)

    def test_invalid_status(self):
        """Invalid status value detected."""
        from sot_integrity import _validate_workflow
        data = {
            "workflow": {
                "id": "wf-001",
                "name": "Test",
                "phase": "research",
                "status": "bogus",
                "language_mode": "english-first",
                "schema_version": "1.0.0"
            }
        }
        errors = _validate_workflow(data)
        assert any("Invalid workflow.status" in e for e in errors)


class TestTaskValidation:
    """Test tasks section validation."""

    def test_valid_tasks(self):
        """Valid task list passes."""
        from sot_integrity import _validate_tasks
        data = {
            "tasks": [
                {"id": "R-1", "status": "pending", "depends_on": []},
                {"id": "R-2", "status": "in_progress", "depends_on": []},
                {"id": "P-1", "status": "pending", "depends_on": ["R-1", "R-2"]},
            ]
        }
        errors = _validate_tasks(data)
        assert errors == []

    def test_duplicate_task_ids(self):
        """Duplicate task IDs detected."""
        from sot_integrity import _validate_tasks
        data = {
            "tasks": [
                {"id": "R-1", "status": "pending", "depends_on": []},
                {"id": "R-1", "status": "completed", "depends_on": []},
            ]
        }
        errors = _validate_tasks(data)
        assert any("Duplicate" in e for e in errors)

    def test_invalid_task_status(self):
        """Invalid task status detected."""
        from sot_integrity import _validate_tasks
        data = {
            "tasks": [
                {"id": "R-1", "status": "nonexistent_status", "depends_on": []},
            ]
        }
        errors = _validate_tasks(data)
        assert any("invalid status" in e for e in errors)

    def test_circular_dependency_detected(self):
        """Circular dependencies in task graph detected."""
        from sot_integrity import _validate_tasks
        data = {
            "tasks": [
                {"id": "A", "status": "pending", "depends_on": ["B"]},
                {"id": "B", "status": "pending", "depends_on": ["C"]},
                {"id": "C", "status": "pending", "depends_on": ["A"]},
            ]
        }
        errors = _validate_tasks(data)
        assert any("Circular" in e for e in errors)

    def test_empty_tasks_valid(self):
        """Empty tasks list is valid."""
        from sot_integrity import _validate_tasks
        data = {"tasks": []}
        errors = _validate_tasks(data)
        assert errors == []
