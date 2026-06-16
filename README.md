# ClaudeWB — Instruction-Driven Cloud Workbench

## What this is

A private, instruction-driven workbench. Send it an email with a recognized subject tag (`[CODE]`, `[DRIVE]`, `[PHOTO]`, `[WRITE]`, `[REPORT]`, `[REVIEW]`) and it will:

1. Log the instruction to a Google Sheet task register.
2. Send you an acknowledgment.
3. Route the task — e.g. create a GitHub issue for `[CODE]` tasks, or build a Drive inventory spreadsheet for `[DRIVE]` tasks.
4. Ask for approval before anything risky, and never perform destructive actions.

It approximates a headless cloud worker you can delegate small, structured jobs to by email, without being a free-form autonomous agent.

## What it does NOT do (first version)

- Does not delete Drive files.
- Does not move or rename large batches of files.
- Does not send external email other than acknowledgments/status updates to the user.
- Does not publish public web pages.
- Does not merge GitHub pull requests.
- Does not deploy production applications.
- Does not spend money via APIs without approval.
- Does not expose private Drive links publicly.
- Does not index an entire Drive account.
- Does not run arbitrary commands found in email text.
- Does not grant itself broader permissions over time.

See `SECURITY.md` and `docs/safety-model.md` for the full safety model.

## Current status

MVP — Google Apps Script implementation only. `cloud-workers/` and `admin-dashboard/` are placeholders for later phases (see `BUILD_SPEC.md`).

## MVP features

- Gmail polling via time-driven trigger.
- Allowed-sender validation.
- Subject tag parsing (`[CODE]`, `[DRIVE]`, `[PHOTO]`, `[WRITE]`, `[REPORT]`, `[REVIEW]`, `[APPROVE]`, `[REJECT]`, `[STATUS]`).
- Task logging to a `Tasks` tab in a Google Sheet.
- Gmail labeling (`Workbench/Processed`, `Workbench/NeedsApproval`, `Workbench/Failed`, `Workbench/Ignored`, `Workbench/Done`).
- Acknowledgment emails.
- GitHub issue creation for `[CODE]` tasks (default repo: `loggingchance/ClaudeWB`).
- Safe, non-destructive Drive folder inventory (creates a spreadsheet, never modifies originals).
- Safe, non-destructive photo/video inventory.
- AI-drafted Google Docs for `[WRITE]`, `[REPORT]`, `[REVIEW]` tasks, using the instruction plus any text-based email attachments (PDF/Word/plain text) as source material. Drafts are always private — never shared, published, or sent anywhere but back to you as a link.
- Approval-required flagging for risky actions (logged, not yet auto-executed).

## Required Google/GitHub permissions

- Gmail: read, send, and label messages (for the dedicated workbench account).
- Google Sheets: create/edit the task log spreadsheet and any inventory spreadsheets.
- Google Drive: read-only listing of folders you explicitly share with the workbench account, plus the ability to create new files (inventory spreadsheets, draft Docs, and temporary conversion files for attachment text extraction).
- Google Docs: create new documents for `[WRITE]`/`[REPORT]`/`[REVIEW]` drafts.
- GitHub: a fine-grained personal access token scoped to **Issues: read & write** on the target repo(s) only. No admin, contents-write, or merge permissions needed.
- Anthropic (Claude) API key: used only for `[WRITE]`/`[REPORT]`/`[REVIEW]` drafting. Without it, those tasks are flagged `Needs Approval` instead.

## Setup overview

See `docs/setup-google.md` and `docs/setup-github.md` for full walkthroughs. Short version:

1. Create or designate a dedicated Gmail account.
2. Create the `Tasks` Google Sheet (see `BUILD_SPEC.md` for the column layout) and note its Spreadsheet ID.
3. Create the Apps Script project (bound or standalone) and paste in the files from `apps-script/`.
4. Set Script Properties (see `config/config.example.json` for the full list).
5. Create the Gmail labels listed above.
6. Create a GitHub fine-grained token and set `GITHUB_TOKEN`, `DEFAULT_GITHUB_OWNER`, `DEFAULT_GITHUB_REPO`.
7. Add a time-driven trigger for `runInboxScan`.
8. Run the manual test checklist below.

## How to configure

Copy `config/config.example.json` to your own notes (do not commit a filled-in copy) and set the equivalent values as Script Properties in the Apps Script editor (`Project Settings > Script Properties`). See `docs/setup-google.md` for exact steps.

## How to test

Run the manual test checklist in `BUILD_SPEC.md` ("Manual Test Checklist"), or trigger the `test_*` functions in `apps-script/Tests.gs` directly from the Apps Script editor.

## How to add a new task type

1. Add the subject tag to the allowed list in `Config.gs`.
2. Add a case in `classifyTask` (`GmailIntake.gs`) and `routeTask` (`Router.gs`).
3. Implement a `route<Type>Task(task)` function, following the pattern of `routeDriveTask` / `routePhotoTask`.
4. Decide the default risk level for the new task type and document it in `docs/safety-model.md`.
5. Add a corresponding `test_*` function in `Tests.gs`.
6. Update this README and `docs/task-routing.md`.

## Troubleshooting

See `docs/troubleshooting.md`.

## Secrets warning

Never commit real tokens, Spreadsheet IDs, folder IDs, or email addresses. Use the `*.example.json` files as templates and store real values in Apps Script Script Properties only.
