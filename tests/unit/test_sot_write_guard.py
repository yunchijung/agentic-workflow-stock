"""Tests for sot_write_guard.py — SOT single-writer enforcement."""
import json
import time
import pytest
from pathlib import Path
from unittest.mock import patch

import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / ".claude" / "hooks" / "scripts"))


class TestLockValidation:
    """Test lock file existence and expiry logic."""

    def setup_method(self):
        """Set up test fixtures."""
        self.project_root = Path(__file__).resolve().parents[2]
        self.lock_file = self.project_root / ".claude" / "runtime" / ".sot-write-lock"
        self.lock_file.parent.mkdir(parents=True, exist_ok=True)
        # Clean up before each test
        self.lock_file.unlink(missing_ok=True)

    def teardown_method(self):
        """Clean up after each test."""
        self.lock_file.unlink(missing_ok=True)

    def test_no_lock_blocks_write(self):
        """Without lock file, SOT write should be blocked (exit 2)."""
        assert not self.lock_file.exists()
        from sot_write_guard import _lock_is_valid
        assert _lock_is_valid() is False

    def test_valid_lock_allows_write(self):
        """With valid lock file, SOT write should be allowed."""
        lock_data = {
            "holder": "orchestrator",
            "timestamp": time.time(),
            "operation": "test_write"
        }
        self.lock_file.write_text(json.dumps(lock_data), encoding="utf-8")
        from sot_write_guard import _lock_is_valid
        assert _lock_is_valid() is True

    def test_expired_lock_blocks_write(self):
        """Lock older than 300s should be treated as expired (orphaned)."""
        lock_data = {
            "holder": "orchestrator",
            "timestamp": time.time() - 400,  # 400 seconds ago
            "operation": "stale_operation"
        }
        self.lock_file.write_text(json.dumps(lock_data), encoding="utf-8")
        from sot_write_guard import _lock_is_valid
        assert _lock_is_valid() is False
        # Expired lock should be cleaned up
        assert not self.lock_file.exists()

    def test_corrupted_lock_blocks_write(self):
        """Corrupted lock file should be removed and write blocked."""
        self.lock_file.write_text("not valid json{{{", encoding="utf-8")
        from sot_write_guard import _lock_is_valid
        assert _lock_is_valid() is False
        assert not self.lock_file.exists()

    def test_sot_target_detection(self):
        """Correctly identifies state.yaml as SOT target."""
        from sot_write_guard import _is_sot_target
        assert _is_sot_target({"file_path": "/project/state.yaml"}) is True
        assert _is_sot_target({"file_path": "/project/outputs/something.md"}) is False
        assert _is_sot_target({"file_path": ""}) is False
