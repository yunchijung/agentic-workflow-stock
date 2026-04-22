"""
English Enforcement (Advisory)
Triggers: PostToolUse (Write) on outputs/**/*-en.md
Purpose: WARN if non-English content detected in English output files.
         Advisory only — does not block. Orchestrator decides action.
Exit: 0 always (advisory warning via stderr)
"""

import sys
import json
import re
import time
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[3]
ALERT_LOG = PROJECT_ROOT / ".claude" / "runtime" / "english_enforcement.log"

# Korean character range detection (Hangul syllables + Jamo)
KOREAN_PATTERN = re.compile(r"[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]")

# Threshold: if more than 10% of non-whitespace chars are Korean → warn
KOREAN_THRESHOLD = 0.10


def _log(message: str) -> None:
    """Write to enforcement log."""
    try:
        ALERT_LOG.parent.mkdir(parents=True, exist_ok=True)
        timestamp = time.strftime("%Y-%m-%dT%H:%M:%S")
        with open(ALERT_LOG, "a", encoding="utf-8") as f:
            f.write(f"{timestamp} | {message}\n")
    except OSError:
        pass


def _check_english(file_path: str) -> tuple[bool, float]:
    """Check if file content is predominantly English. Returns (is_english, korean_ratio)."""
    try:
        content = Path(file_path).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return True, 0.0  # Can't read → assume fine

    # Remove markdown formatting, code blocks, whitespace for analysis
    text_only = re.sub(r"```[\s\S]*?```", "", content)  # Remove code blocks
    text_only = re.sub(r"`[^`]*`", "", text_only)  # Remove inline code
    text_only = re.sub(r"\s+", "", text_only)  # Remove whitespace

    if len(text_only) == 0:
        return True, 0.0

    korean_chars = len(KOREAN_PATTERN.findall(text_only))
    ratio = korean_chars / len(text_only)

    return ratio < KOREAN_THRESHOLD, ratio


def main() -> int:
    """Main hook logic. Always returns 0 (advisory)."""
    try:
        tool_input = json.loads(sys.stdin.read()) if not sys.stdin.isatty() else {}
    except (json.JSONDecodeError, EOFError):
        tool_input = {}

    file_path = tool_input.get("file_path", "")

    # Only check English output files (ending in -en.md)
    if not file_path.endswith("-en.md"):
        return 0

    is_english, korean_ratio = _check_english(file_path)

    if not is_english:
        percentage = korean_ratio * 100
        _log(f"WARNING: {file_path} contains {percentage:.1f}% Korean characters")
        print(
            f"ADVISORY: Output file '{Path(file_path).name}' contains "
            f"{percentage:.1f}% Korean characters. "
            f"English-first standard requires all -en.md files to be English. "
            f"Orchestrator should verify and request English redo if needed.",
            file=sys.stderr,
        )

    return 0  # Always allow — advisory only


if __name__ == "__main__":
    sys.exit(main())
