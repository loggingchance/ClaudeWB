# Changelog

## Unreleased

- Fix `classifyTask` to match lowercase subject tags (e.g. `[drive]`), not just uppercase.
- Add AI-drafted Google Doc generation for `[WRITE]`/`[REPORT]`/`[REVIEW]` tasks via the Claude API, with text extraction from PDF/Word/plain-text email attachments (`WritingWorker.gs`). Drafts are always private; nothing is shared, published, or sent anywhere but back to the sender.
- Initial scaffold of the instruction-driven cloud workbench (Apps Script MVP).
- Gmail intake, subject tag parsing, allowed-sender check, task logging to Google Sheets.
- GitHub issue creation for `[CODE]` tasks (default repo: `loggingchance/ClaudeWB`).
- Safe, non-destructive Drive and photo/video inventory generation.
- Approval workflow logging (flagging only — execution not yet implemented).
- Setup docs, security model, manual test checklist.
