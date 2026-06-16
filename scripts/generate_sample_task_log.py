#!/usr/bin/env python3
"""
Generates a sample 'Tasks' sheet as a CSV, matching the column layout in
BUILD_SPEC.md, so you can eyeball the expected shape or import it into a
test spreadsheet before wiring up the real Apps Script flow.

Usage:
    python scripts/generate_sample_task_log.py > sample_tasks.csv
"""

import csv
import sys
from datetime import datetime, timedelta

HEADERS = [
    "Task ID", "Received At", "Sender", "Subject", "Category", "Project",
    "Instruction", "Links", "Status", "Risk Level", "Needs Approval",
    "Approval Token", "Assigned Worker", "GitHub Repo", "GitHub Issue URL",
    "Drive Folder URL", "Result URL", "Error", "Last Updated", "Completed At",
]

SAMPLE_ROWS = [
    {
        "Task ID": "WB-20260101-090000-AB12",
        "Sender": "you@example.com",
        "Subject": "[CODE] Fix the login redirect bug",
        "Category": "CODE",
        "Project": "DEFAULT",
        "Instruction": "Fix the login redirect bug",
        "Status": "Completed",
        "Risk Level": "Low",
        "GitHub Repo": "loggingchance/ClaudeWB",
        "GitHub Issue URL": "https://github.com/loggingchance/ClaudeWB/issues/1",
        "Result URL": "https://github.com/loggingchance/ClaudeWB/issues/1",
    },
    {
        "Task ID": "WB-20260101-091500-CD34",
        "Sender": "you@example.com",
        "Subject": "[DRIVE] Inventory folder https://drive.google.com/drive/folders/EXAMPLE",
        "Category": "DRIVE",
        "Instruction": "Inventory folder https://drive.google.com/drive/folders/EXAMPLE",
        "Links": "https://drive.google.com/drive/folders/EXAMPLE",
        "Status": "Completed",
        "Risk Level": "Low",
        "Drive Folder URL": "https://drive.google.com/drive/folders/EXAMPLE",
        "Result URL": "https://docs.google.com/spreadsheets/d/EXAMPLE_INVENTORY",
    },
    {
        "Task ID": "WB-20260101-093000-EF56",
        "Sender": "someone-unauthorized@example.com",
        "Subject": "[CODE] please do something",
        "Category": "Unclassified",
        "Status": "Ignored",
        "Risk Level": "Low",
    },
]


def main():
    now = datetime(2026, 1, 1, 9, 0, 0)
    writer = csv.DictWriter(sys.stdout, fieldnames=HEADERS)
    writer.writeheader()
    for i, row in enumerate(SAMPLE_ROWS):
        full_row = {h: row.get(h, "") for h in HEADERS}
        ts = (now + timedelta(minutes=15 * i)).strftime("%Y-%m-%d %H:%M:%S")
        full_row["Received At"] = full_row["Received At"] or ts
        full_row["Last Updated"] = full_row["Last Updated"] or ts
        writer.writerow(full_row)


if __name__ == "__main__":
    main()
