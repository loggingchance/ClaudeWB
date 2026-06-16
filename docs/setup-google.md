# Google Setup

## 1. Decide on the Gmail account

Use a dedicated Gmail account if possible (`workbench@yourdomain.com` or a fresh personal Gmail). This limits the blast radius if the Apps Script project is ever compromised, and keeps the inbox free of unrelated mail.

## 2. Create the task log spreadsheet

1. Create a new Google Sheet (in the dedicated account, or shared with it).
2. Rename the first tab to `Tasks`. The script will add the header row automatically on first run if it's missing, but you can also paste in the headers listed in `BUILD_SPEC.md` ("Required Google Sheet") yourself.
3. Copy the Spreadsheet ID from the URL: `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`.

## 3. Create the Apps Script project

1. From the Sheet: **Extensions > Apps Script** (this binds the script to the sheet, which is fine — `TASK_SPREADSHEET_ID` is still set explicitly so the script doesn't depend on binding).
2. Delete the default `Code.gs` boilerplate.
3. Create each file listed in `apps-script/` (matching names) and paste in the corresponding content from this repo.
4. Open `appsscript.json` via **Project Settings > Show "appsscript.json" manifest file in editor** and replace its contents with `apps-script/appsscript.json`.

## 4. Set Script Properties

In the Apps Script editor: **Project Settings > Script Properties > Add script property**. Add each property listed in `config/config.example.json`, with your real values:

- `ALLOWED_SENDERS`
- `TASK_SPREADSHEET_ID`
- `GITHUB_TOKEN`
- `DEFAULT_GITHUB_OWNER`
- `DEFAULT_GITHUB_REPO`
- `REPO_MAP_JSON`
- `PROCESSED_LABEL`, `FAILED_LABEL`, `NEEDS_APPROVAL_LABEL`, `IGNORED_LABEL`, `DONE_LABEL` (optional — defaults match the spec)
- `TIMEZONE`
- `MAX_EMAILS_PER_RUN`
- `ANTHROPIC_API_KEY` (only needed for `[WRITE]`/`[REPORT]`/`[REVIEW]` tasks — see https://console.anthropic.com)
- `ANTHROPIC_MODEL` (optional — defaults to `claude-sonnet-4-6`)
- `DRAFTS_FOLDER_ID` (optional — Drive folder ID to file generated drafts into)

## 5. Authorize scopes

Run any function once manually (e.g. `getConfig`) from the editor. Google will prompt you to review and authorize the OAuth scopes listed in `appsscript.json`. Accept them under the dedicated account.

## 6. Create Gmail labels

The script creates labels automatically on first run (`ensureLabelsExist_` in `GmailIntake.gs`), but you can pre-create them under the dedicated Gmail account if you prefer:

```text
Workbench/Processed
Workbench/NeedsApproval
Workbench/Failed
Workbench/Ignored
Workbench/Done
```

## 7. Create the time-driven trigger

Run `setupTrigger` once from the Apps Script editor (or **Triggers > Add Trigger** manually, choosing `runInboxScan`, time-driven, every 10 minutes). See `apps-script/Code.gs`.

## 8. Share Drive folders

For `[DRIVE]` and `[PHOTO]` tasks, share only the specific folders you want inventoried with the dedicated account (Viewer access is enough — the script never writes into the inventoried folder itself, only creates a new standalone spreadsheet).
