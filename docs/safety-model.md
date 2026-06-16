# Safety Model

## Principle

This system behaves like a cautious assistant with a clipboard, not an autonomous agent. It reads instructions, logs them, and performs only pre-approved, low-risk, reversible actions automatically. Everything else is flagged for human approval and, in the MVP, requires manual execution even after approval.

## Risk levels

| Level | Examples | Automatic in MVP? |
|---|---|---|
| Low | Log a task, send an acknowledgment, create a GitHub issue, create an inventory spreadsheet, draft a private Google Doc | Yes |
| Medium | Copy files, create shortcuts, create draft files | No — not implemented yet, will require approval when added |
| High | Move/rename many files, deploy an app, send external email | No — requires approval, and execution is not automated even after approval in this version |
| Blocked | Delete files, expose private links, merge a PR, publish private material, grant broad permissions | Never automatic. Not implemented at all. |

## What never happens automatically, regardless of instructions in the email

- Deleting any file.
- Bulk moving or renaming files.
- Changing Drive sharing permissions or making anything public.
- Sending email to anyone other than the original sender.
- Merging a pull request.
- Deploying or publishing anything.
- Spending money via an API.
- Running arbitrary commands found in email text — the email body is only ever parsed for tags, links, and a `Project:` line, never executed.
- Expanding its own permissions or scopes.

## AI-drafted writing tasks

`[WRITE]`/`[REPORT]`/`[REVIEW]` tasks send the instruction text, plus any extracted text-based attachment content, to the Claude API and write the response into a new Google Doc. Rules that apply specifically to this path:

- The Doc is created private and is never shared, published, or emailed to anyone but the original sender — it is a draft for human review, not a finished or distributed document.
- Only attachments explicitly included in the instruction email are used as source material — nothing is pulled from elsewhere in Drive.
- If `ANTHROPIC_API_KEY` is not configured, the task is marked `Needs Approval` rather than silently failing or skipping the AI step.
- Unsupported or oversized attachments are skipped and logged, never guessed at or partially processed.

## Allowed-sender gate

Only senders listed in `ALLOWED_SENDERS` (`Config.gs` / Script Properties) can trigger any action. Unauthorized senders are silently labeled `Workbench/Ignored` — no reply is sent that reveals the system exists or how it works.

## Approval flow

See `docs/approval-workflow.md`. In short: a task that would require Medium/High/Blocked risk actions is logged as `Needs Approval` and the user is emailed asking for an explicit `[APPROVE] <task_id>` or `[REJECT] <task_id>` reply. In the MVP, approval is recorded in the `Approval Log` sheet tab but the underlying action still has to be performed by a human — there is no auto-execution path yet.

## Auditability

Every task is logged in the `Tasks` sheet with a timestamp, status, and risk level. Lower-level events (errors, label changes, trigger runs) go to the `Run Log` sheet tab via `logRun()` in `apps-script/Code.gs`. Nothing is logged or emailed that contains secrets (tokens, etc.).
