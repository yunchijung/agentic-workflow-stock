"""
TDD Enforcer
Triggers: PreToolUse (Write|Edit) on implementation source files
Purpose: Ensure a corresponding test file exists BEFORE implementation code.
         Complements existing block_test_file_edit.py (TDD guard for test files).
Exit: 0 = ALLOW (test exists or file is a test/config), 2 = BLOCK (no test found)
"""

import sys
import json
from pathlib import Path

# Constants
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# Directories that contain implementation code requiring tests
IMPL_DIRS = {"src", "lib", "hooks/scripts"}

# Patterns that are NOT implementation (don't require prior tests)
EXEMPT_PATTERNS = {
    "test_",           # Test files themselves
    "__pycache__",     # Cache
    ".pyc",            # Compiled
    "conftest",        # Test config
    "__init__",        # Package init
}

# File extensions that require TDD
TDD_EXTENSIONS = {".py", ".ts", ".js"}

# Directories where new hooks live (require tests)
NEW_HOOK_NAMES = {
    "sot_write_guard", "sot_integrity", "tdd_enforcer",
    "workflow_quality_gate", "ccp_enforcer",
    "translation_trigger", "english_enforcement",
}


def _is_exempt(file_path: Path) -> bool:
    """Check if file is exempt from TDD requirement."""
    name = file_path.stem
    name_lower = name.lower()

    for pattern in EXEMPT_PATTERNS:
        if pattern in name_lower:
            return True

    # Config files, docs, YAML, MD are always exempt
    if file_path.suffix not in TDD_EXTENSIONS:
        return True

    # Agent definitions, skill docs are exempt
    if file_path.suffix == ".md":
        return True

    # Existing hooks (not new infrastructure) are exempt
    if "hooks/scripts" in str(file_path):
        if name not in NEW_HOOK_NAMES:
            return True  # Existing hook — don't enforce TDD retroactively

    return False


def _find_test_file(impl_path: Path) -> Path | None:
    """Find the corresponding test file for an implementation file."""
    name = impl_path.stem
    test_name = f"test_{name}.py"

    # Search in tests/ directory tree
    tests_dir = PROJECT_ROOT / "tests"
    if tests_dir.exists():
        for test_file in tests_dir.rglob(test_name):
            return test_file

    # Also check same directory (co-located tests)
    same_dir_test = impl_path.parent / test_name
    if same_dir_test.exists():
        return same_dir_test

    return None


def _test_has_content(test_path: Path) -> bool:
    """Check test file has at least one test function/method."""
    try:
        content = test_path.read_text(encoding="utf-8")
        return "def test_" in content or "class Test" in content
    except OSError:
        return False


def main() -> int:
    """Main hook logic."""
    try:
        tool_input = json.loads(sys.stdin.read()) if not sys.stdin.isatty() else {}
    except (json.JSONDecodeError, EOFError):
        tool_input = {}

    file_path_str = tool_input.get("file_path", "")
    if not file_path_str:
        return 0  # No file path — not our concern

    file_path = Path(file_path_str)

    # Only check Python/TS/JS implementation files
    if _is_exempt(file_path):
        return 0

    # Find corresponding test
    test_file = _find_test_file(file_path)

    if test_file is None:
        print(
            f"TDD ENFORCER: No test file found for '{file_path.name}'. "
            f"Write tests/*/test_{file_path.stem}.py FIRST before implementing. "
            f"TDD Protocol: Red (test) → Green (implement) → Refactor.",
            file=sys.stderr,
        )
        return 2  # BLOCK — no test exists

    if not _test_has_content(test_file):
        print(
            f"TDD ENFORCER: Test file '{test_file.name}' exists but has no test functions. "
            f"Add at least one 'def test_...' before implementing.",
            file=sys.stderr,
        )
        return 2  # BLOCK — test exists but empty

    return 0  # Test exists and has content — ALLOW


if __name__ == "__main__":
    sys.exit(main())
