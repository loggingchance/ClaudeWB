# Task Routing

## Subject tags

| Tag | Category | Handler | MVP behavior |
|---|---|---|---|
| `[CODE]` | CODE | `GitHub.gs::routeCodeTask` | Creates a GitHub issue in the mapped repo (default `loggingchance/ClaudeWB`) |
| `[DRIVE]` | DRIVE | `DriveWorker.gs::routeDriveTask` | Creates a read-only inventory spreadsheet of the supplied Drive folder |
| `[PHOTO]` | PHOTO | `PhotoWorker.gs::routePhotoTask` | Creates a read-only image/video inventory spreadsheet with suggested grouping |
| `[WRITE]` | WRITE | `Router.gs::routeWritingTask` | Logs the task as `Waiting`, assigned to `human-review` |
| `[REPORT]` | REPORT | `Router.gs::routeWritingTask` | Same as `[WRITE]` |
| `[REVIEW]` | REVIEW | `Router.gs::routeWritingTask` | Same as `[WRITE]` |
| `[APPROVE]` | n/a | `Approval.gs::processApprovalMessages` | Records approval decision, does not execute |
| `[REJECT]` | n/a | `Approval.gs::processApprovalMessages` | Records rejection |
| `[STATUS]` | n/a | Not yet implemented | Reserved for a future "what's the status of task X" query |
| (none recognized) | Unclassified | `GmailIntake.gs::processInstructionMessage` | Logs the task, replies asking for a recognized tag |

## Project inference

`inferProject(subject, body)` in `GmailIntake.gs` looks for a line like:

```text
Project: FCO
```

in either the subject or body (case-insensitive). If found, it's used to look up a repo in `REPO_MAP_JSON` for `[CODE]` tasks. If no project is found, or it's not in the map, the `DEFAULT` entry is used and `resolveRepoForProject_` falls through to `DEFAULT_GITHUB_OWNER`/`DEFAULT_GITHUB_REPO` if `DEFAULT` isn't set either.

## Drive folder extraction

`extractDriveFolderId(text)` in `GmailIntake.gs` matches:

- `https://drive.google.com/drive/folders/<ID>`
- `...?id=<ID>` (the older "open" URL style)

`DriveWorker.gs` and `PhotoWorker.gs` both check all extracted links first, then fall back to scanning the raw instruction body, via `extractDriveFolderId_FromTask_`.

## Adding a new tag

See the README section "How to add a new task type" — add the tag to `SUPPORTED_TAGS` in `Config.gs`, add a case to `routeTask` in `Router.gs`, implement the worker, and add a `test_*` function.
