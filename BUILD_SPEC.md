# Claude Code Build Spec: Instruction-Driven Cloud Workbench

## Purpose

This document is written for Claude Code. It describes how to build an instruction-driven cloud workbench that receives tasks by email, logs them, routes them to the correct workflow, and reports results back to the user.

The system is meant to approximate the useful part of a headless Mac or always-available cloud worker, but without relying on a physical computer. The user should be able to send instructions to a dedicated email address and have the system do safe, structured work involving GitHub, Google Drive, Google Sheets, Google Apps Script, Google Cloud, and later AI-assisted document/photo workflows.

The name of the system is intentionally left blank. Do not create a public brand name. Use neutral placeholders such as `cloud-workbench`, `instruction-workbench`, or `[PROJECT_NAME]` until the user supplies a name.

## Core Product Description

Build a private, instruction-driven workbench with these capabilities:

1. Monitor a dedicated Gmail inbox for instruction emails.
2. Parse subject tags such as `[CODE]`, `[DRIVE]`, `[PHOTO]`, `[WRITE]`, `[REPORT]`, and `[REVIEW]`.
3. Log every instruction to a Google Sheet task register.
4. Send an acknowledgment email to the sender.
5. For coding tasks, create a GitHub issue in the appropriate repository.
6. For Drive tasks, create safe inventory or review actions.
7. For photo tasks, create inventory and review workflows without deleting or moving originals.
8. For writing/report tasks, create draft files or task entries for human review.
9. Require approval before destructive, public, expensive, or permission-changing actions.
10. Maintain logs and make the system auditable.

## Important Behavioral Requirement

This system must be safe and controlled. It is not a free-form autonomous agent.

The first version must not:

- delete Drive files;
- permanently move large batches of files;
- send external emails other than acknowledgments/status messages;
- publish public web pages;
- merge GitHub pull requests;
- deploy production applications;
- spend money through APIs without approval;
- expose private Google Drive links publicly;
- index an entire Google Drive account;
- run arbitrary commands from email text;
- give itself broad permissions.

The first version should:

- read instructions;
- log tasks;
- acknowledge receipt;
- create GitHub issues for code tasks;
- create Drive inventory spreadsheets for Drive tasks;
- create non-destructive photo inventories;
- generate draft files where appropriate;
- ask questions when details are missing;
- ask for approval before risky operations.

## How Claude Code Should Work on This Project

When working from this spec, Claude Code should:

1. Read this file completely before writing code.
2. Create a concise implementation plan before making large changes.
3. Ask the user questions when credentials, repository names, folder IDs, deployment preferences, or risk thresholds are missing.
4. Prefer small, testable increments.
5. Avoid adding unnecessary frameworks.
6. Keep credentials out of source control.
7. Create `.env.example`, `config.example.json`, or equivalent placeholder files.
8. Include setup instructions for all external services.
9. Add tests or validation scripts where practical.
10. Leave clear TODO markers only where human configuration is genuinely required.
11. Never invent secrets, email addresses, repository names, folder IDs, project IDs, or tokens.
12. Never hard-code personal information except where the user explicitly provides it.
13. Use conservative defaults.

## Suggested Repository Structure

Create a repo with this structure:

```text
/
  README.md
  CLAUDE.md
  BUILD_SPEC.md
  SECURITY.md
  TASKS.md
  CHANGELOG.md
  .gitignore

  /docs
    architecture.md
    setup-google.md
    setup-github.md
    safety-model.md
    approval-workflow.md
    task-routing.md
    operations.md
    troubleshooting.md

  /config
    config.example.json
    routing.example.json

  /apps-script
    appsscript.json
    Code.gs
    GmailIntake.gs
    TaskLog.gs
    Router.gs
    GitHub.gs
    DriveWorker.gs
    PhotoWorker.gs
    Approval.gs
    Emailer.gs
    Config.gs
    Tests.gs

  /cloud-workers
    README.md
    /drive-worker
      main.py
      requirements.txt
      .env.example
      tests/
    /rag-sync-worker
      main.py
      requirements.txt
      .env.example
      tests/

  /admin-dashboard
    README.md
    package.json
    src/

  /templates
    github_issue_code.md
    github_issue_drive.md
    github_issue_photo.md
    email_acknowledgment.md
    email_needs_approval.md
    email_completed.md
    email_failed.md

  /scripts
    local_validate_config.py
    generate_sample_task_log.py
```

For the MVP, it is acceptable to implement only the Google Apps Script portion and documentation. The `cloud-workers` and `admin-dashboard` folders can start as placeholders with clear README files.

## Recommended First Implementation

Start with a Google Apps Script MVP because it is closest to Gmail, Drive, and Sheets.

The MVP should include:

1. Gmail polling or Gmail trigger logic.
2. Email subject tag parser.
3. Allowed sender validation.
4. Google Sheet task log creation/update.
5. Gmail labels for processed messages.
6. Acknowledgment email.
7. GitHub issue creation for `[CODE]` tasks.
8. Placeholder handling for `[DRIVE]`, `[PHOTO]`, `[WRITE]`, `[REPORT]`, and `[REVIEW]`.
9. Safe Drive inventory for `[DRIVE]` tasks if a Drive folder link or folder ID is supplied.
10. No destructive Drive operations.

## Google Apps Script MVP Details

### Required Google Sheet

Create or use a Google Sheet with a tab named `Tasks`.

Columns:

```text
Task ID
Received At
Sender
Subject
Category
Project
Instruction
Links
Status
Risk Level
Needs Approval
Approval Token
Assigned Worker
GitHub Repo
GitHub Issue URL
Drive Folder URL
Result URL
Error
Last Updated
Completed At
```

Optional tabs:

```text
Config
Allowed Senders
Repo Map
Folder Map
Approval Log
Run Log
```

### Gmail Labels

Create/use these Gmail labels:

```text
Workbench/Processed
Workbench/NeedsApproval
Workbench/Failed
Workbench/Ignored
Workbench/Done
```

Do not delete instruction emails.

### Subject Tags

Support these subject tags:

```text
[CODE]
[DRIVE]
[PHOTO]
[WRITE]
[REPORT]
[REVIEW]
[APPROVE]
[REJECT]
[STATUS]
```

If an email lacks a recognized tag, log it as `Unclassified` and reply asking the user to resend with one of the supported tags.

### Allowed Senders

Only process instructions from configured allowed senders.

If a message is from an unauthorized sender:

1. Do not run any task.
2. Label it `Workbench/Ignored`.
3. Optionally log it as ignored.
4. Do not reveal system details in any reply.

### Task ID Format

Use a simple sortable task ID:

```text
WB-YYYYMMDD-HHMMSS-XXXX
```

Where `XXXX` is a short random string.

### Task Status Values

Use:

```text
New
Accepted
Routed
Needs Approval
Waiting
In Progress
Completed
Failed
Rejected
Ignored
Cancelled
```

### Risk Levels

Use:

```text
Low
Medium
High
Blocked
```

Examples:

- Low: create task log entry, send acknowledgment, create GitHub issue, create inventory spreadsheet.
- Medium: copy files, create shortcuts, create draft files.
- High: move many files, rename many files, deploy app, send external email.
- Blocked: delete files, expose private links, merge PR, publish private material, grant broad permissions.

## GitHub Integration

### Purpose

For `[CODE]` tasks, create a GitHub issue in a configured repository. The issue becomes the handoff point for Codex, Claude Code, or a human developer.

### Required Configuration

Use script properties or config values for:

```text
GITHUB_TOKEN
DEFAULT_GITHUB_OWNER
DEFAULT_GITHUB_REPO
REPO_MAP_JSON
```

Do not commit tokens.

### Repo Mapping

Support project-to-repo mapping.

Example:

```json
{
  "FCO": {
    "owner": "example-owner",
    "repo": "fco-forest-carbon-online"
  },
  "WRSP": {
    "owner": "example-owner",
    "repo": "wrsp-app"
  },
  "DEFAULT": {
    "owner": "example-owner",
    "repo": "general-workbench-tasks"
  }
}
```

The project can be inferred from the subject, body, or a simple line in the email:

```text
Project: FCO
Repo: fco-forest-carbon-online
```

If no repo can be inferred, use the default repo and mark the task as needing review.

### GitHub Issue Template for `[CODE]`

Create issues like this:

```markdown
# Workbench Task: {{task_id}}

## Category

CODE

## User Instruction

{{instruction_body}}

## Links Found

{{links}}

## Source Email

From: {{sender}}
Received: {{received_at}}
Subject: {{subject}}

## Safety Notes

- Do not merge to main without approval.
- Do not deploy public changes without approval.
- Do not add secrets to source code.
- Ask questions if requirements are unclear.

## Expected Output

Create a branch and pull request if code changes are required. If the task is unclear, comment with questions.
```

### Optional Codex/Claude Handoff

Do not assume direct Codex or Claude Code API integration in the MVP.

For the first version, creating a GitHub issue is enough. The user can later trigger Codex, Claude Code, or a human workflow from the issue.

Later, add optional fields for:

```text
codex_status
claude_status
pr_url
branch_name
```

## Drive Worker MVP

### Purpose

For `[DRIVE]` tasks, create safe inventories and proposed actions. Do not modify files in bulk without approval.

### Drive Task Input

The email may contain:

```text
Folder: <Google Drive folder URL>
Action: inventory
Project: WoodWise
```

Or:

```text
Please inventory this folder: <URL>
```

### Supported First Actions

1. Inventory folder.
2. List files recursively.
3. Create a Google Sheet inventory.
4. Capture metadata:
   - File name
   - File ID
   - MIME type
   - URL
   - Parent folder
   - Created time if available
   - Modified time
   - Size if available
   - Owner if available
   - File extension
   - Is folder
   - Is image/video/document/spreadsheet/presentation/PDF
5. Email the user a link to the inventory sheet.

### Do Not Yet Support Automatically

- moving originals;
- deleting files;
- renaming files;
- changing permissions;
- making public links;
- indexing all Drive content;
- downloading large numbers of files.

### Proposed Future Drive Actions

These should be documented but blocked until implemented with approval:

```text
Create shortcuts into review folders
Copy files to project folders
Generate folder summaries
Detect duplicate filenames
Detect likely duplicate files
Find recently modified files
Create source inventories for RAG chat apps
Prepare public-safe source folders
```

## Photo Worker MVP

### Purpose

For `[PHOTO]` tasks, inventory and organize review workflows for thousands of photos without risking originals.

### First Version Behavior

1. Accept a Drive folder link.
2. Recursively inventory image and video files.
3. Create a Google Sheet with photo/video metadata.
4. Add suggested year/month grouping based on available dates.
5. Add suggested category columns but do not fill AI classifications yet.
6. Add a `Review Status` column.
7. Add a `Proposed Folder` column.
8. Email the inventory link.

### Metadata Fields

```text
File Name
File ID
URL
MIME Type
Extension
Parent Folder
Size
Created Time
Modified Time
Year
Month
Likely Source
Is Image
Is Video
Suggested Year-Month Folder
Potential Duplicate Group
Review Status
Proposed Category
Notes
```

### Future Photo Capabilities

Implement later only after MVP:

```text
Create non-destructive shortcut folders
Generate contact sheets
Use AI vision on selected batches
Classify forestry/logging/sawmill/equipment/event/document/photos
Create public-use candidate folder
Generate captions and alt text
Detect blurry or tiny images
Detect screenshots
```

### Safety Rules for Photos

Never delete originals.

Never mass-move originals in first version.

Prefer shortcuts or copied review folders.

Require approval before bulk changes.

## Writing Worker MVP

### Purpose

For `[WRITE]`, `[REPORT]`, and `[REVIEW]` tasks, create structured task records and optionally create draft files.

The MVP may only log the task and create a GitHub issue or Drive placeholder. Do not attempt to fully automate long-form writing unless a specific integration is added.

### Future Behavior

Possible later behavior:

1. Create a Google Doc draft.
2. Create a Markdown draft in a private repo.
3. Attach source links.
4. Generate a first-pass outline.
5. Ask clarifying questions if missing source material.
6. Return the draft link by email.

### Writing Safety

Do not publish writing automatically.

Do not send externally without approval.

Do not use confidential files unless explicitly included in the selected source folder.

## Approval Workflow

### Purpose

Some actions should require explicit human approval.

### Approval Trigger Examples

Require approval for:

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

### Approval Email

When approval is needed, send an email:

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

### Approval Handling

The system should recognize replies containing:

```text
[APPROVE] WB-...
[REJECT] WB-...
```

For MVP, it is acceptable to log approval/rejection without executing the approved action. Execution can be implemented later.

## Configuration

Use Google Apps Script PropertiesService for secrets and config that should not be in source code.

Required properties:

```text
ALLOWED_SENDERS
TASK_SPREADSHEET_ID
GITHUB_TOKEN
DEFAULT_GITHUB_OWNER
DEFAULT_GITHUB_REPO
REPO_MAP_JSON
PROCESSED_LABEL
FAILED_LABEL
NEEDS_APPROVAL_LABEL
TIMEZONE
MAX_EMAILS_PER_RUN
```

Create `config.example.json` documenting these values.

Do not commit real secrets.

## Setup Instructions to Generate

Claude Code should create setup docs for:

1. Creating the dedicated Gmail account.
2. Creating the task log Google Sheet.
3. Creating the Apps Script project.
4. Adding script properties.
5. Creating Gmail labels.
6. Creating a GitHub fine-grained token.
7. Configuring repo mapping.
8. Creating a time-driven trigger.
9. Running the first test.
10. Troubleshooting common failures.

## Recommended Apps Script Functions

Implement functions such as:

```javascript
function runInboxScan()
function processInstructionMessage(message)
function parseInstructionEmail(message)
function classifyTask(subject, body)
function isAllowedSender(sender)
function createTaskRecord(task)
function updateTaskStatus(taskId, status, fields)
function sendAcknowledgment(task)
function routeTask(task)
function routeCodeTask(task)
function createGitHubIssue(task)
function routeDriveTask(task)
function inventoryDriveFolder(folderId, task)
function routePhotoTask(task)
function createPhotoInventory(folderId, task)
function sendNeedsApproval(task, action)
function processApprovalMessages()
function extractLinks(text)
function extractDriveFolderId(text)
function inferProject(subject, body)
function getConfig()
function logRun(event)
```

## Testing and Validation

Because Apps Script testing is awkward, include simple validation functions.

Examples:

```javascript
function test_parseSubjectTags()
function test_extractDriveFolderId()
function test_inferProject()
function test_buildGitHubIssuePayload()
function test_riskRules()
```

Also create a manual test checklist.

### Manual Test Checklist

1. Send `[CODE] Test issue creation`.
2. Confirm email is logged to the task sheet.
3. Confirm acknowledgment email is sent.
4. Confirm Gmail label is applied.
5. Confirm GitHub issue is created.
6. Send `[DRIVE] Inventory folder <folder URL>`.
7. Confirm inventory spreadsheet is created.
8. Confirm no files are moved or deleted.
9. Send unauthorized email.
10. Confirm it is ignored.
11. Send untagged email.
12. Confirm system asks for proper tag.
13. Send `[APPROVE] <task_id>`.
14. Confirm approval is logged.

## README Requirements

The README should include:

- What the project does.
- What it does not do.
- Current status.
- Safety model.
- MVP features.
- Setup overview.
- Required Google/GitHub permissions.
- How to configure.
- How to test.
- How to add a new task type.
- How to troubleshoot.
- Warning that secrets must never be committed.

## CLAUDE.md Requirements

Create a `CLAUDE.md` file instructing Claude Code how to work on the repo.

It should include:

```markdown
# Claude Code Instructions

- Read BUILD_SPEC.md before making changes.
- Preserve safety gates.
- Never add destructive Drive operations without approval logic.
- Never commit secrets.
- Prefer small commits.
- Keep Apps Script code modular.
- Update README and docs when behavior changes.
- Add or update tests when parsing/routing logic changes.
- Ask the user for missing Gmail, GitHub, Google Sheet, or Drive details.
- Do not invent repository names, folder IDs, tokens, or email addresses.
```

## Security Requirements

Create `SECURITY.md`.

It should say:

- Use a dedicated Google account where possible.
- Share only selected Drive folders with the system.
- Use least-privilege GitHub tokens.
- Keep tokens in Apps Script PropertiesService or deployment secrets.
- Do not log secrets.
- Do not expose private Drive URLs publicly.
- Do not process instructions from unauthorized senders.
- Review all high-risk actions.
- Prefer shortcuts/copies over moves.
- Never delete files automatically.

## Later Cloud Worker Expansion

After the Apps Script MVP is stable, add Cloud Run/FastAPI workers for heavier jobs.

Possible workers:

1. Drive file indexing worker.
2. Photo classification worker.
3. RAG source sync worker.
4. Report generator.
5. Web admin dashboard backend.

### Cloud Worker Architecture

```text
Gmail / Apps Script Intake
        ↓
Task Sheet / Queue
        ↓
Cloud Run Worker
        ↓
Google Drive / GitHub / OpenAI / other APIs
        ↓
Task Sheet + Email Status
```

### FastAPI Worker Endpoints

Possible future endpoints:

```text
GET /health
POST /tasks/{task_id}/run-drive-inventory
POST /tasks/{task_id}/run-photo-inventory
POST /tasks/{task_id}/sync-rag-source-folder
POST /tasks/{task_id}/generate-report
POST /tasks/{task_id}/estimate-cost
```

Do not implement these until the MVP is stable unless the user asks.

## Later Admin Dashboard

An admin dashboard can be built later.

Pages:

1. Task list.
2. Task detail.
3. Approval queue.
4. Drive inventory results.
5. Photo inventory results.
6. GitHub issue links.
7. Error log.
8. Settings.

For MVP, the Google Sheet is the admin dashboard.

## Acceptance Criteria for MVP

The MVP is complete when:

1. A dedicated Gmail inbox can receive instruction emails.
2. The system processes only allowed senders.
3. Recognized subject tags are parsed correctly.
4. Every accepted task is logged in a Google Sheet.
5. Acknowledgment emails are sent.
6. Processed Gmail messages are labeled.
7. `[CODE]` tasks create GitHub issues.
8. `[DRIVE]` tasks with a folder link create an inventory spreadsheet or at least a logged task if folder access is missing.
9. `[PHOTO]` tasks create image/video inventory records or at least a logged task if folder access is missing.
10. No destructive actions occur.
11. Approval-required actions are identified and marked.
12. Setup documentation is complete enough for the user to configure accounts and tokens.
13. Secrets are not committed.
14. The user can run a manual end-to-end test.

## Questions Claude Code Should Ask the User

Claude Code may ask questions as needed. Suggested questions:

1. What dedicated Gmail address will receive instructions?
2. What Google account should own the Apps Script and task log?
3. What email addresses are allowed to send instructions?
4. What GitHub owner/account should receive issues?
5. What is the default GitHub repository for general tasks?
6. Which project names should map to which repositories?
7. Should the first version create GitHub issues only, or also comments/labels?
8. Should Drive tasks create a new inventory spreadsheet per task or one master inventory workbook?
9. Should Drive inventories scan subfolders recursively by default?
10. What maximum number of files should be scanned in one run?
11. What actions should always require approval?
12. Should photo tasks include videos?
13. Should photo tasks create shortcuts in review folders in the first version, or inventory only?
14. Should the system reply only to the sender or also CC another email?
15. Should the system use a personal Gmail account, Google Workspace account, or dedicated project account?
16. Should the system be built with clasp for local deployment of Apps Script?
17. Should there be a public/private separation for app code and planning docs?

## Recommended First Claude Code Task

Begin with this scoped task:

```text
Create the initial repository for an instruction-driven cloud workbench.

Implement the Google Apps Script MVP that scans a dedicated Gmail inbox for instruction emails from allowed senders, parses subject tags, logs tasks in a Google Sheet, sends acknowledgment emails, labels processed messages, and creates GitHub issues for [CODE] tasks.

Add placeholder handlers for [DRIVE], [PHOTO], [WRITE], [REPORT], and [REVIEW]. Add safe Drive inventory support for a supplied Google Drive folder URL if feasible, but do not move, rename, delete, publish, or alter Drive files. Include config examples, setup docs, README, SECURITY.md, CLAUDE.md, and a manual test checklist.
```

## Development Notes

Use Apps Script-compatible JavaScript.

Keep code modular even though Apps Script is not a modern module system by default.

Avoid unnecessary dependencies.

If using `clasp`, include instructions but do not require it for a nontechnical first setup.

Use clear function names.

Use extensive comments around permissions and safety gates.

Design the system so additional task types can be added later.

Prefer understandable code over clever code.

## Final Principle

This system should feel like a cloud worker that can receive instructions and start work on its own, but it should behave like a cautious assistant with a clipboard, not like an uncontrolled autonomous agent.

First make it reliable.

Then make it useful.

Only then make it more autonomous.
