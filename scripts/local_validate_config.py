#!/usr/bin/env python3
"""
Validates a local config JSON file against the shape expected by the
Apps Script workbench (see config/config.example.json). This does not
talk to Google or GitHub — it only checks that required keys are present
and look plausible, so you can catch typos before pasting values into
Apps Script Script Properties.

Usage:
    python scripts/local_validate_config.py path/to/your-config.json
"""

import json
import re
import sys

REQUIRED_KEYS = [
    "ALLOWED_SENDERS",
    "TASK_SPREADSHEET_ID",
]

OPTIONAL_KEYS = [
    "GITHUB_TOKEN",
    "DEFAULT_GITHUB_OWNER",
    "DEFAULT_GITHUB_REPO",
    "REPO_MAP_JSON",
    "PROCESSED_LABEL",
    "FAILED_LABEL",
    "NEEDS_APPROVAL_LABEL",
    "IGNORED_LABEL",
    "DONE_LABEL",
    "TIMEZONE",
    "MAX_EMAILS_PER_RUN",
]

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def validate(config: dict) -> list:
    errors = []

    for key in REQUIRED_KEYS:
        if not config.get(key):
            errors.append(f"Missing required key: {key}")

    senders = config.get("ALLOWED_SENDERS", "")
    if senders:
        for addr in [s.strip() for s in senders.split(",") if s.strip()]:
            if not EMAIL_RE.match(addr):
                errors.append(f"ALLOWED_SENDERS contains an invalid address: {addr!r}")

    repo_map_raw = config.get("REPO_MAP_JSON")
    if repo_map_raw:
        try:
            repo_map = json.loads(repo_map_raw)
            if "DEFAULT" not in repo_map:
                errors.append("REPO_MAP_JSON has no 'DEFAULT' entry")
            for project, info in repo_map.items():
                if not isinstance(info, dict) or "owner" not in info or "repo" not in info:
                    errors.append(f"REPO_MAP_JSON entry {project!r} must have 'owner' and 'repo'")
        except json.JSONDecodeError as e:
            errors.append(f"REPO_MAP_JSON is not valid JSON: {e}")

    max_emails = config.get("MAX_EMAILS_PER_RUN")
    if max_emails is not None:
        try:
            if int(max_emails) <= 0:
                errors.append("MAX_EMAILS_PER_RUN must be a positive integer")
        except (TypeError, ValueError):
            errors.append("MAX_EMAILS_PER_RUN must be an integer")

    known_keys = set(REQUIRED_KEYS) | set(OPTIONAL_KEYS)
    for key in config:
        if key.startswith("_"):
            continue
        if key not in known_keys:
            errors.append(f"Unknown key (typo?): {key}")

    return errors


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)

    with open(sys.argv[1], "r", encoding="utf-8") as f:
        config = json.load(f)

    errors = validate(config)

    if errors:
        print(f"FAILED — {len(errors)} issue(s) found:")
        for e in errors:
            print(f"  - {e}")
        sys.exit(1)

    print("OK — config looks valid.")


if __name__ == "__main__":
    main()
