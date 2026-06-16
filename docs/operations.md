# Operations

## Normal operation

`runInboxScan` fires every ~10 minutes (per the trigger created by `setupTrigger` in `Code.gs`). Each run:

1. Processes any pending `[APPROVE]`/`[REJECT]` replies.
2. Scans up to `MAX_EMAILS_PER_RUN` unread, unprocessed instruction emails.
3. Logs, acknowledges, and routes each one.
4. Labels the source message and marks it read.

## Where to look when something seems wrong

- **`Tasks` sheet tab** — the status of every task, including errors in the `Error` column.
- **`Run Log` sheet tab** — lower-level events and stack traces from `logRun()`.
- **`Approval Log` sheet tab** — history of approve/reject decisions.
- **Apps Script editor > Executions** — full execution history and logs, including any uncaught exceptions from the trigger.
- **Gmail labels** (`Workbench/Processed`, `Workbench/Failed`, `Workbench/Ignored`, `Workbench/NeedsApproval`, `Workbench/Done`) — quick visual check of how a given email was handled.

## Pausing the system

Run `removeTrigger()` from the Apps Script editor to stop `runInboxScan` from firing. Run `setupTrigger()` to resume.

## Rotating the GitHub token

1. Generate a new fine-grained token (see `docs/setup-github.md`).
2. Update the `GITHUB_TOKEN` Script Property.
3. Revoke the old token on GitHub.

## Changing allowed senders

Update the `ALLOWED_SENDERS` Script Property (comma-separated emails). Takes effect on the next `runInboxScan`.

## Capacity limits

`MAX_EMAILS_PER_RUN` caps both new instruction processing and approval-reply processing per run, as a safety valve against runaway loops or mail bombs. Raise it only if you understand the throughput implications (each task may make a GitHub API call or a recursive Drive walk).
