<!--
Reference template for a future [DRIVE] task GitHub issue, e.g. when a Drive
task turns into engineering work (a new sync tool, etc). Not currently
created automatically — [DRIVE] tasks produce an inventory spreadsheet
instead (see DriveWorker.gs). Kept here for when Drive tasks need a code
handoff.
-->

# Workbench Task: {{task_id}}

## Category

DRIVE

## User Instruction

{{instruction_body}}

## Drive Folder

{{drive_folder_url}}

## Inventory Result

{{inventory_sheet_url}}

## Source Email

From: {{sender}}
Received: {{received_at}}
Subject: {{subject}}

## Safety Notes

- Do not move, rename, or delete any files referenced in the inventory without explicit approval.
- Do not change sharing permissions.
- Treat the inventory spreadsheet as read-only source of truth; do not regenerate destructively.

## Expected Output

Review the inventory and propose next steps. Comment with questions if the requested action is unclear.
