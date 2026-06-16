# Claude Code Instructions

- Read BUILD_SPEC.md before making changes.
- Preserve safety gates. Never weaken or bypass an existing approval check, allowed-sender check, or risk-level gate without explicit user instruction.
- Never add destructive Drive operations (delete, bulk move, bulk rename, permission changes, public link creation) without approval logic gating them first.
- Never commit secrets. Real tokens, sheet IDs, folder IDs, and email addresses belong in Script Properties or local `.env`/`config.json` files, never in source control.
- Prefer small commits.
- Keep Apps Script code modular — one concern per `.gs` file, matching the existing file layout.
- Update README.md and relevant docs/ files when behavior changes.
- Add or update `Tests.gs` validation functions when parsing/routing logic changes.
- Ask the user for missing Gmail, GitHub, Google Sheet, or Drive details rather than guessing.
- Do not invent repository names, folder IDs, tokens, or email addresses. Use placeholders (e.g. `REPLACE_ME`) and call them out clearly.
- This project's GitHub owner/repo is `loggingchance/ClaudeWB` (also the default repo for `[CODE]` tasks) — already confirmed by the user, safe to use as a real default in config examples.
