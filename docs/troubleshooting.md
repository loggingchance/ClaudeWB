# Troubleshooting

## Nothing happens after sending an instruction email

- Check the trigger exists: Apps Script editor > Triggers. If missing, run `setupTrigger()`.
- Check the sender is in `ALLOWED_SENDERS` (case-insensitive, exact email match).
- Check the subject has a recognized tag in brackets, e.g. `[CODE]` — tags are matched with a strict `[TAG]` pattern.
- Check `MAX_EMAILS_PER_RUN` hasn't been exhausted by other unread mail in the inbox.

## Email was ignored but I'm an allowed sender

- Confirm the "From" address Gmail recorded matches what's in `ALLOWED_SENDERS` exactly — sending from an alias or a different account than expected is the most common cause.

## "Config incomplete" error in Run Log

- `TASK_SPREADSHEET_ID` or `ALLOWED_SENDERS` Script Property is missing or empty. Check Project Settings > Script Properties.

## GitHub issue creation fails

- Check `Run Log` / task `Error` column for the HTTP status code and message returned by GitHub.
- 401/403 — token is invalid, expired, or lacks Issues: write permission on the target repo.
- 404 — the owner/repo in `REPO_MAP_JSON` or `DEFAULT_GITHUB_OWNER`/`DEFAULT_GITHUB_REPO` doesn't exist or the token can't see it.

## Drive/Photo inventory task stuck in "Waiting"

- No Drive folder link was found in the email. Resend with a folder URL like `https://drive.google.com/drive/folders/<ID>` either as a link or after a line like `Folder: <URL>`.
- Confirm the folder is shared with the dedicated workbench Google account (Viewer access is enough).

## Drive/Photo inventory task failed with a permissions error

- The folder isn't shared with the account running the Apps Script project, or the OAuth scopes haven't been (re-)authorized after editing `appsscript.json`. Re-run any function manually to trigger the authorization prompt.

## Approval reply didn't do anything

- The subject must start with `[APPROVE] WB-...` or `[REJECT] WB-...` (the task ID right after the tag).
- The sender must be in `ALLOWED_SENDERS`.
- Remember: approval is only logged in the MVP. It does not trigger automatic execution of the underlying action — check `docs/approval-workflow.md`.

## I changed `appsscript.json` and now nothing runs

- Re-open the manifest in the Apps Script editor and confirm the JSON is valid.
- Re-authorize scopes by running a function manually from the editor.
