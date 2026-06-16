# Approval Workflow

## When approval is required

Per `BUILD_SPEC.md`, require approval before:

- moving or renaming more than a small number of files;
- copying large volumes of data;
- changing sharing permissions;
- making any Drive folder public;
- sending email to anyone other than the user;
- publishing a website;
- deploying an app;
- creating API resources with costs;
- using AI vision over large batches;
- indexing sensitive source folders;
- merging pull requests.

None of these are implemented yet in the MVP — they're documented here so that when they are added, they're wired through the approval gate from day one rather than bolted on after.

## How a task enters "Needs Approval"

A worker function (e.g. a future `DriveWorker.gs` bulk-move action) calls `sendNeedsApproval(task, actionSummary)` and sets the task's status to `Needs Approval` via `updateTaskStatus`. See `apps-script/Emailer.gs` and the MVP example in `GitHub.gs::routeCodeTask` (which uses the same email when `GITHUB_TOKEN` is missing, as a stand-in for "needs configuration before it can proceed").

## The approval email

```text
Subject: [APPROVAL REQUIRED] {{task_id}} {{short_description}}

This task is ready for approval.

Task ID: {{task_id}}
Requested action: {{action_summary}}
Risk level: {{risk_level}}
Estimated scope: {{scope}}
Result preview: {{preview_link}}

Reply with:
[APPROVE] {{task_id}}

or

[REJECT] {{task_id}}
```

See `templates/email_needs_approval.md`.

## Handling the reply

`apps-script/Approval.gs::processApprovalMessages()` runs at the start of every `runInboxScan` cycle. It:

1. Searches for unread messages with subject starting `[APPROVE]` or `[REJECT]`.
2. Validates the sender against `ALLOWED_SENDERS`.
3. Extracts the task ID from the subject.
4. Updates the task's status (`Waiting` for approved, `Rejected` for rejected) and appends a row to the `Approval Log` sheet tab.
5. Sends a short acknowledgment back to the sender.

## What happens after approval (MVP limitation)

The MVP **does not execute the approved action automatically**. Approval is recorded so a human (or a later version of the system) can perform the action and then manually update the task status to `Completed`. This is intentional — see "Final Principle" in `BUILD_SPEC.md`: reliability first, usefulness second, autonomy last.
